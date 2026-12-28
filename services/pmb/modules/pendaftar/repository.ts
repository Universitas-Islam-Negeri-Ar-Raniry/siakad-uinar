import { Prisma, PrismaClient } from "../../../../generated/prisma/client";
import { KODE_SYARAT_ADMINISTRASI } from "./berkas";
import { ID_KEBUTUHAN_KHUSUS_DASAR } from "./schema";
import type { dataBayarFormulir } from "../tagihan/aturan";
import type { StatusVerifikasiPendaftar } from "./verifikasi-berkas";

/** Klien Prisma biasa atau klien transaksi interaktif. */
export type Db = PrismaClient | Prisma.TransactionClient;

export type PendaftarDataPayload = Omit<
   Prisma.pendaftarUncheckedCreateInput,
   "id" | "id_periode_pendaftaran" | "id_jenis_program_periode_pendaftaran" | "kode_pendaftar" | "tanggal_daftar" | "sumber"
>;

/** Wilayah (kecamatan) beserta induknya (kabupaten/kota dan provinsi) untuk label. */
const selectWilayah = {
   id: true,
   nama: true,
   wilayah: {
      select: {
         nama: true,
         wilayah: {
            select: { nama: true },
         },
      },
   },
} as const;

const periodeSelect = {
   select: {
      id: true,
      tanggal_mulai: true,
      tanggal_berakhir: true,
      periode: { select: { id_periode: true, nama: true } },
      gelombang: { select: { id: true, nama: true } },
      jalur_pendaftaran: { select: { id: true, nama: true } },
      sistem_kuliah: { select: { id: true, nama: true } },
   },
} as const;

const selectJenisProgramPeriode = {
   select: {
      id: true,
      jumlah_pilihan: true,
      jumlah_pilihan_wajib: true,
      jenis_program: { select: { id: true, kode: true, nama: true } },
   },
} as const;

/** Jenis kebutuhan khusus yang dipilih pendaftar; kosong jika tidak berkebutuhan khusus. */
export type KebutuhanKhususInput = { ids: number[]; user_modified?: string };

const toKebutuhanKhususRows = (input: KebutuhanKhususInput) =>
   input.ids.map((id_kebutuhan_khusus) => ({ id_kebutuhan_khusus, user_modified: input.user_modified }));

const selectKebutuhanKhususPendaftar = {
   select: { kebutuhan_khusus: { select: { id: true, nama: true } } },
   orderBy: { id_kebutuhan_khusus: "asc" },
} as const;

/** Kolom ringkas untuk tabel. */
const listFields = {
   id: true,
   foto_link_view: true,
   kode_pendaftar: true,
   nama_mahasiswa: true,
   jenis_kelamin: true,
   nik: true,
   nisn: true,
   email: true,
   handphone: true,
   tanggal_daftar: true,
   aktif: true,
   finalisasi_data: true,
   status_bayar_formulir: true,
   id_periode_pendaftaran: true,
   periode_pendaftaran: periodeSelect,
   jenis_program_periode_pendaftaran: selectJenisProgramPeriode,
   kebutuhan_khusus: true,
   kebutuhan_khusus_pendaftar: selectKebutuhanKhususPendaftar,
} as const;

/**
 * Status verifikasi berkas per pendaftar dalam lingkup `scope`. Satu sumber untuk filter dan tampilan daftar.
 * Syarat wajib tanpa berkas dihitung belum valid. Pas foto ikut: belum ada atau TIDAK_VALID = perlu perbaikan,
 * MENUNGGU = perlu verifikasi; TERVERIFIKASI hanya bila semua berkas wajib dan foto VALID.
 * Raw SQL (juga semua query yang memakai fungsi ini): status dihitung dari beberapa tabel dan tidak tersimpan sebagai
 * kolom, sehingga Prisma tidak bisa memfilter, menghitung, atau membagi halaman berdasarkan status itu. Alternatifnya
 * memuat semua pendaftar ke memori. Nilai dinamis dikirim sebagai parameter.
 */
export const statusVerifikasiSql = (scope: Prisma.Sql) => Prisma.sql`
   SELECT p.id,
      CASE
         WHEN p.finalisasi_data <> 'IYA' THEN 'BELUM_FINALISASI'
         WHEN COUNT(*) FILTER (WHERE b.status_verifikasi = 'MENUNGGU') > 0
            OR p.status_verifikasi_foto = 'MENUNGGU' THEN 'PERLU_VERIFIKASI'
         WHEN COUNT(*) FILTER (WHERE b.status_verifikasi = 'TIDAK_VALID') > 0
            OR COUNT(*) FILTER (WHERE sp.id IS NOT NULL AND sp.wajib = 'IYA' AND b.id IS NULL) > 0
            OR p.status_verifikasi_foto IS NULL OR p.status_verifikasi_foto = 'TIDAK_VALID' THEN 'MENUNGGU_PERBAIKAN'
         ELSE 'TERVERIFIKASI'
      END AS status
   FROM pendaftar p
   LEFT JOIN (syarat_pendaftaran sp
      JOIN jenis_syarat_seleksi j ON j.id = sp.id_jenis_syarat_seleksi AND j.kode = ${KODE_SYARAT_ADMINISTRASI})
      ON sp.id_periode_pendaftaran = p.id_periode_pendaftaran
   LEFT JOIN berkas_pendaftar b ON b.id_syarat_pendaftaran = sp.id AND b.id_pendaftar = p.id
   WHERE ${scope}
   GROUP BY p.id, p.finalisasi_data, p.status_verifikasi_foto`;

/**
 * Id pendaftar dengan status verifikasi berkas tertentu, opsional dibatasi satu periode. `lingkup` menambah syarat
 * SQL lain agar status hanya dihitung untuk pendaftar yang memang lolos filter daftar.
 */
export const getIdPendaftarByStatusVerifikasiRepository = async (
   prisma: PrismaClient | Prisma.TransactionClient,
   status: StatusVerifikasiPendaftar,
   id_periode_pendaftaran?: string,
   lingkup: Prisma.Sql[] = [],
) => {
   const syarat = [...(id_periode_pendaftaran ? [Prisma.sql`p.id_periode_pendaftaran = ${id_periode_pendaftaran}::uuid`] : []), ...lingkup];
   // Status selain BELUM_FINALISASI hanya mungkin untuk pendaftar final.
   if (status !== "BELUM_FINALISASI") syarat.push(Prisma.sql`p.finalisasi_data = 'IYA'`);
   const scope = syarat.length ? Prisma.join(syarat, " AND ") : Prisma.sql`TRUE`;
   const rows = await prisma.$queryRaw<{ id: string }[]>`SELECT s.id FROM (${statusVerifikasiSql(scope)}) s WHERE s.status = ${status}`;
   return rows.map((row) => row.id);
};

/** Status verifikasi berkas untuk pendaftar pada satu halaman daftar. */
export const getStatusVerifikasiPendaftarRepository = async (prisma: PrismaClient, ids: string[]) => {
   if (ids.length === 0) return new Map<string, StatusVerifikasiPendaftar>();
   const rows = await prisma.$queryRaw<{ id: string; status: StatusVerifikasiPendaftar }[]>(
      statusVerifikasiSql(Prisma.sql`p.id = ANY(${ids}::uuid[])`),
   );
   return new Map(rows.map((row) => [row.id, row.status]));
};

export const getAllRepository = async (
   prisma: PrismaClient,
   filter: {
      take: number;
      skip: number;
      search?: string;
      id_periode_pendaftaran?: string;
      id_jenis_program?: string;
      id_periode?: number;
      id_gelombang?: string;
      id_jalur_pendaftaran?: number;
      aktif?: Prisma.pendaftarWhereInput["aktif"];
      finalisasi_data?: Prisma.pendaftarWhereInput["finalisasi_data"];
      status_verifikasi_berkas?: StatusVerifikasiPendaftar;
      status_bayar_formulir?: Prisma.pendaftarWhereInput["status_bayar_formulir"];
   },
) => {
   // BELUM_FINALISASI cukup dari kolom; status lain dihitung SQL dalam lingkup filter lain, bukan seluruh pendaftar.
   const statusFilter = filter.status_verifikasi_berkas;
   // Lingkup beranda: sama dengan lingkup periode_pendaftaran pada hitungan antrian dashboard.
   const syaratPeriode = [
      ...(filter.id_periode ? [Prisma.sql`pp.id_periode = ${filter.id_periode}`] : []),
      ...(filter.id_gelombang ? [Prisma.sql`pp.id_gelombang = ${filter.id_gelombang}::uuid`] : []),
      ...(filter.id_jalur_pendaftaran ? [Prisma.sql`pp.id_jalur_pendaftaran = ${filter.id_jalur_pendaftaran}`] : []),
   ];
   const lingkup = [
      ...(syaratPeriode.length
         ? [Prisma.sql`p.id_periode_pendaftaran IN (SELECT pp.id FROM periode_pendaftaran pp WHERE ${Prisma.join(syaratPeriode, " AND ")})`]
         : []),
      ...(filter.id_jenis_program
         ? [
              Prisma.sql`p.id_jenis_program_periode_pendaftaran IN (SELECT id FROM jenis_program_periode_pendaftaran WHERE id_jenis_program = ${filter.id_jenis_program}::uuid)`,
           ]
         : []),
      ...(typeof filter.aktif === "string" ? [Prisma.sql`p.aktif::text = ${filter.aktif}`] : []),
   ];
   const idStatus =
      statusFilter && statusFilter !== "BELUM_FINALISASI"
         ? await getIdPendaftarByStatusVerifikasiRepository(prisma, statusFilter, filter.id_periode_pendaftaran, lingkup)
         : undefined;

   const where: Prisma.pendaftarWhereInput = {
      ...(idStatus ? { id: { in: idStatus } } : {}),
      ...(statusFilter === "BELUM_FINALISASI" ? { NOT: { finalisasi_data: "IYA" } } : {}),
      ...(filter.id_periode_pendaftaran ? { id_periode_pendaftaran: filter.id_periode_pendaftaran } : {}),
      ...(filter.id_periode || filter.id_gelombang || filter.id_jalur_pendaftaran
         ? {
              periode_pendaftaran: {
                 ...(filter.id_periode ? { id_periode: filter.id_periode } : {}),
                 ...(filter.id_gelombang ? { id_gelombang: filter.id_gelombang } : {}),
                 ...(filter.id_jalur_pendaftaran ? { id_jalur_pendaftaran: filter.id_jalur_pendaftaran } : {}),
              },
           }
         : {}),
      ...(filter.id_jenis_program ? { jenis_program_periode_pendaftaran: { id_jenis_program: filter.id_jenis_program } } : {}),
      ...(filter.aktif ? { aktif: filter.aktif } : {}),
      ...(filter.finalisasi_data ? { finalisasi_data: filter.finalisasi_data } : {}),
      ...(filter.status_bayar_formulir ? { status_bayar_formulir: filter.status_bayar_formulir } : {}),
      ...(filter.search
         ? {
              OR: [
                 { nama_mahasiswa: { contains: filter.search, mode: "insensitive" } },
                 { kode_pendaftar: { contains: filter.search, mode: "insensitive" } },
                 { email: { contains: filter.search, mode: "insensitive" } },
                 { nik: { startsWith: filter.search } },
                 { nisn: { startsWith: filter.search } },
              ],
           }
         : {}),
   };

   const queries = {
      data: prisma.pendaftar.findMany({
         where,
         take: filter.take,
         skip: filter.skip,
         select: listFields,
         orderBy: [{ tanggal_daftar: "desc" }, { kode_pendaftar: "desc" }],
      }),
      total: prisma.pendaftar.count({ where }),
   };

   const [data, total] = await Promise.all([queries.data, queries.total]);
   const status = await getStatusVerifikasiPendaftarRepository(
      prisma,
      data.map((row) => row.id),
   );

   return {
      data: data.map(({ foto_link_view, ...row }) => ({
         ...row,
         foto_ada: Boolean(foto_link_view),
         status_verifikasi_berkas: status.get(row.id) ?? "BELUM_FINALISASI",
      })),
      total,
   };
};

const omitFoto = {
   foto_link_view: true,
   foto_link_download: true,
   foto_mime_type: true,
   foto_diperbarui: true,
   status_verifikasi_foto: true,
   catatan_verifikasi_foto: true,
   foto_diverifikasi_oleh: true,
   foto_diverifikasi_pada: true,
} as const;

export const getDetailRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.pendaftar.findUnique({
      where: { id },
      // Kolom foto (berisi tautan Drive dan verifikator) dikirim terpisah lewat `fotoUntukKlien`.
      omit: omitFoto,
      include: {
         periode_pendaftaran: periodeSelect,
         agama: { select: { id: true, nama: true } },
         negara: { select: { id: true, nama: true } },
         wilayah: { select: selectWilayah },
         jenis_tinggal: { select: { id: true, nama: true } },
         alat_transportasi: { select: { id: true, nama: true } },
         jas_almamater: { select: { id: true, kode: true, nama: true } },
         suku: { select: { id: true, nama: true } },
         jenis_program_periode_pendaftaran: selectJenisProgramPeriode,
         kebutuhan_khusus_pendaftar: selectKebutuhanKhususPendaftar,
      },
   });
};

/** Format kode pendaftar periode: prefix + nomor urut dengan jumlah digit tetap. `null` jika periode tidak ditemukan. */
export const getKodePendaftarFormatRepository = async (prisma: Db, id_periode_pendaftaran: string) => {
   return await prisma.periode_pendaftaran.findUnique({
      where: { id: id_periode_pendaftaran },
      select: { prefik_kode_pendaftar: true, jumlah_kode_pendaftar: true, berbayar: true, khusus_klaim: true },
   });
};

/**
 * Membuat pendaftar dengan kode `prefix + nomor urut` berikutnya pada periode tersebut.
 * Nomor urut diambil dari kode terbesar yang sudah ada; bentrok kode saat pendaftaran bersamaan
 * ditangani pemanggil dengan mencoba ulang (P2002).
 * Mengembalikan `null` jika nomor urut sudah melebihi jumlah digit.
 */
export const createRepository = async (
   prisma: Db,
   input: {
      id_periode_pendaftaran: string;
      id_jenis_program_periode_pendaftaran: string;
      prefix: string;
      jumlahDigit: number;
      tanggal_daftar: Date;
      payload: PendaftarDataPayload;
      kebutuhanKhusus: KebutuhanKhususInput;
      /** Akun portal pemilik pendaftaran; kosong bila dibuat admin. */
      id_auth_user?: string;
      sumber: "PORTAL" | "ADMIN" | "IMPORT";
      /** Status bayar formulir awal dan tagihan formulir (bila periode berbayar). */
      bayar: ReturnType<typeof dataBayarFormulir>;
   },
) => {
   const buat = async (tx: Prisma.TransactionClient) => {
      const terakhir = await tx.pendaftar.findFirst({
         where: { id_periode_pendaftaran: input.id_periode_pendaftaran, kode_pendaftar: { startsWith: input.prefix } },
         orderBy: { kode_pendaftar: "desc" },
         select: { kode_pendaftar: true },
      });

      const urutTerakhir = Number(terakhir?.kode_pendaftar.slice(input.prefix.length)) || 0;
      const urut = urutTerakhir + 1;
      if (String(urut).length > input.jumlahDigit) return null;

      const pendaftar = await tx.pendaftar.create({
         data: {
            ...input.payload,
            status_bayar_formulir: input.bayar.status_bayar_formulir,
            id_periode_pendaftaran: input.id_periode_pendaftaran,
            id_jenis_program_periode_pendaftaran: input.id_jenis_program_periode_pendaftaran,
            id_auth_user: input.id_auth_user,
            sumber: input.sumber,
            kode_pendaftar: `${input.prefix}${String(urut).padStart(input.jumlahDigit, "0")}`,
            tanggal_daftar: input.tanggal_daftar,
            kebutuhan_khusus_pendaftar: {
               createMany: { data: toKebutuhanKhususRows(input.kebutuhanKhusus) },
            },
         },
         select: { id: true, kode_pendaftar: true },
      });

      if ("tagihan" in input.bayar) {
         await tx.tagihan_pendaftar.create({
            data: {
               id_pendaftar: pendaftar.id,
               jenis: "FORMULIR",
               nominal: input.bayar.tagihan.nominal,
               batas_bayar: new Date(input.bayar.tagihan.batas_bayar),
            },
         });
      }

      return pendaftar;
   };

   // Klien transaksi (dari klaim) dipakai langsung; transaksi interaktif Prisma tidak bisa bersarang.
   return "$transaction" in prisma ? await prisma.$transaction(buat) : await buat(prisma);
};

/** Periode pemilik jenis program; `null` jika jenis program tidak ditemukan. */
export const getPeriodeOfJenisProgramRepository = async (prisma: Db, id: string) => {
   return await prisma.jenis_program_periode_pendaftaran.findUnique({
      where: { id },
      select: { id_periode_pendaftaran: true, jumlah_pilihan_wajib: true },
   });
};

/** Periode pendaftar + data untuk validasi finalisasi (status finalisasi, jumlah pilihan wajib, jumlah pilihan tersimpan). */
export const getPeriodeOfPendaftarRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.pendaftar.findUnique({
      where: { id },
      select: {
         id_periode_pendaftaran: true,
         finalisasi_data: true,
         aktif: true,
         jenis_program_periode_pendaftaran: { select: { jumlah_pilihan_wajib: true } },
         _count: { select: { pilihan_prodi_pendaftar: true } },
         pembatalan_nim_pendaftar: { select: { id: true } },
      },
   });
};

/** Ada berkas atau pas foto pendaftar yang sudah diverifikasi (status bukan MENUNGGU atau punya riwayat). */
export const adaVerifikasiBerkasRepository = async (prisma: PrismaClient, id_pendaftar: string) => {
   const [berkas, foto] = await Promise.all([
      prisma.berkas_pendaftar.count({
         where: { id_pendaftar, OR: [{ status_verifikasi: { not: "MENUNGGU" } }, { verifikasi_berkas_pendaftar: { some: {} } }] },
      }),
      prisma.pendaftar.count({ where: { id: id_pendaftar, status_verifikasi_foto: { in: ["VALID", "TIDAK_VALID"] } } }),
   ]);
   return berkas + foto > 0;
};

/** NIK unik per periode (`pendaftar_unique_nik`); `excludeId` untuk mengabaikan baris yang sedang diubah. */
export const isNikTerpakaiRepository = async (
   prisma: Db,
   filter: { nik: string; id_periode_pendaftaran: string; excludeId?: string },
) => {
   const existing = await prisma.pendaftar.findFirst({
      where: {
         nik: filter.nik,
         id_periode_pendaftaran: filter.id_periode_pendaftaran,
         ...(filter.excludeId ? { id: { not: filter.excludeId } } : {}),
      },
      select: { id: true },
   });

   return existing !== null;
};

/** Mengembalikan jumlah baris yang diperbarui (0 jika id tidak ditemukan). */
/** Data pendaftar dan daftar kebutuhan khususnya diganti bersamaan. */
export const updateRepository = async (
   prisma: PrismaClient,
   id: string,
   payload: PendaftarDataPayload,
   kebutuhanKhusus: KebutuhanKhususInput,
) => {
   return await prisma.$transaction(async (tx) => {
      const { count } = await tx.pendaftar.updateMany({
         where: { id },
         data: payload,
      });
      if (count === 0) return 0;

      await tx.kebutuhan_khusus_pendaftar.deleteMany({ where: { id_pendaftar: id } });
      await tx.kebutuhan_khusus_pendaftar.createMany({
         data: toKebutuhanKhususRows(kebutuhanKhusus).map((row) => ({ ...row, id_pendaftar: id })),
      });

      return count;
   });
};

/** Mengembalikan jumlah baris yang dihapus (0 jika id tidak ditemukan). Kebutuhan khusus, pilihan prodi, dan data ayah/ibu/wali pendaftar ikut dihapus. */
export const deleteRepository = async (prisma: PrismaClient, id: string) => {
   const [, , , , , { count }] = await prisma.$transaction([
      prisma.kebutuhan_khusus_pendaftar.deleteMany({ where: { id_pendaftar: id } }),
      prisma.pilihan_prodi_pendaftar.deleteMany({ where: { id_pendaftar: id } }),
      prisma.ayah_pendaftar.deleteMany({ where: { id_pendaftar: id } }),
      prisma.ibu_pendaftar.deleteMany({ where: { id_pendaftar: id } }),
      prisma.wali_pendaftar.deleteMany({ where: { id_pendaftar: id } }),
      prisma.pendaftar.deleteMany({ where: { id } }),
   ]);

   return count;
};

/**
 * Pilihan form dan filter. Wilayah tidak disertakan karena jumlahnya besar; gunakan `cariWilayahRepository`.
 * Periode menyertakan format kode pendaftar agar form bisa memberi tahu periode yang belum siap menerima pendaftar,
 * serta jenis program yang dibuka pada periode tersebut.
 */
export const getFormOptionsRepository = async (prisma: PrismaClient) => {
   const [
      periode_pendaftaran,
      agama,
      negara,
      jenis_tinggal,
      alat_transportasi,
      jas_almamater,
      suku,
      kebutuhan_khusus,
      jenjang_pend,
      pekerjaan,
      penghasilan,
   ] = await Promise.all([
      prisma.periode_pendaftaran.findMany({
         select: {
            id: true,
            status: true,
            tanggal_mulai: true,
            tanggal_berakhir: true,
            prefik_kode_pendaftar: true,
            jumlah_kode_pendaftar: true,
            periode: { select: { nama: true } },
            gelombang: { select: { nama: true } },
            jalur_pendaftaran: { select: { nama: true } },
            jenis_program_periode_pendaftaran: {
               ...selectJenisProgramPeriode,
               orderBy: { jenis_program: { nama: "asc" } },
            },
         },
         orderBy: [{ tanggal_mulai: "desc" }, { id: "asc" }],
      }),
      prisma.agama.findMany({ select: { id: true, nama: true }, orderBy: { id: "asc" } }),
      prisma.negara.findMany({ select: { id: true, nama: true }, orderBy: { nama: "asc" } }),
      prisma.jenis_tinggal.findMany({ select: { id: true, nama: true }, orderBy: { id: "asc" } }),
      prisma.alat_transportasi.findMany({ select: { id: true, nama: true }, orderBy: { id: "asc" } }),
      prisma.jas_almamater.findMany({ select: { id: true, kode: true, nama: true }, orderBy: { kode: "asc" } }),
      prisma.suku.findMany({ select: { id: true, nama: true }, orderBy: { nama: "asc" } }),
      prisma.kebutuhan_khusus.findMany({
         where: { id: { in: ID_KEBUTUHAN_KHUSUS_DASAR } },
         select: { id: true, nama: true },
         orderBy: { id: "asc" },
      }),
      prisma.jenjang_pend.findMany({ select: { id: true, nama: true }, orderBy: { id: "asc" } }),
      prisma.pekerjaan.findMany({ select: { id: true, nama: true }, orderBy: { id: "asc" } }),
      prisma.penghasilan.findMany({ select: { id: true, nama: true }, orderBy: { id: "asc" } }),
   ]);

   return {
      periode_pendaftaran,
      agama,
      negara,
      jenis_tinggal,
      alat_transportasi,
      jas_almamater,
      suku,
      kebutuhan_khusus,
      jenjang_pend,
      pekerjaan,
      penghasilan,
   };
};

/** Cari wilayah berdasarkan nama, maksimal 10 hasil. */
export const cariWilayahRepository = async (prisma: PrismaClient, query: string) => {
   return await prisma.wilayah.findMany({
      take: 10,
      where: {
         nama: {
            contains: query,
            mode: "insensitive",
         },
      },
      select: selectWilayah,
      orderBy: { nama: "asc" },
   });
};

export type PilihanProdiPendaftarDataPayload = Pick<
   Prisma.pilihan_prodi_pendaftarUncheckedCreateInput,
   "id_program_studi" | "user_modified"
>;

const pilihanProdiPendaftarSelectFields = {
   id: true,
   id_pendaftar: true,
   id_periode_pendaftaran: true,
   pilihan_ke: true,
   id_program_studi: true,
   nilai: true,
   rekomendasi: true,
   cadangan: true,
   pj_cadangan: true,
   cadangan_disetujui: true,
   status_lulus: true,
   program_studi: { select: { id: true, kode: true, nama: true, tingkat_pend: { select: { jenjang: true } } } },
} as const;

export const getAllPilihanProdiRepository = async (prisma: PrismaClient, filter: { take: number; skip: number; id_pendaftar: string }) => {
   const where: Prisma.pilihan_prodi_pendaftarWhereInput = { id_pendaftar: filter.id_pendaftar };

   const queries = {
      data: prisma.pilihan_prodi_pendaftar.findMany({
         where,
         take: filter.take,
         skip: filter.skip,
         select: pilihanProdiPendaftarSelectFields,
         orderBy: { pilihan_ke: "asc" },
      }),
      total: prisma.pilihan_prodi_pendaftar.count({ where }),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

export const getDetailPilihanProdiRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.pilihan_prodi_pendaftar.findUnique({
      where: { id },
      select: pilihanProdiPendaftarSelectFields,
   });
};

/** Pendaftar pemilik pilihan + batas jumlah pilihan dari jenis programnya (`jumlah_pilihan`, `jumlah_pilihan_wajib`). */
const pendaftarPilihanProdiSelect = {
   id: true,
   id_periode_pendaftaran: true,
   id_jenis_program_periode_pendaftaran: true,
   jenis_program_periode_pendaftaran: { select: { jumlah_pilihan: true, jumlah_pilihan_wajib: true } },
} as const;

/** Pendaftar pemilik pilihan beserta periode dan jenis programnya; `null` jika pendaftar tidak ditemukan. */
export const getPendaftarOfPilihanProdiRepository = async (prisma: PrismaClient, id_pendaftar: string) => {
   return await prisma.pendaftar.findUnique({
      where: { id: id_pendaftar },
      select: pendaftarPilihanProdiSelect,
   });
};

/** Data pilihan yang sedang diubah; `null` jika tidak ditemukan. */
export const getPilihanProdiOwnerRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.pilihan_prodi_pendaftar.findUnique({
      where: { id },
      select: {
         id_program_studi: true,
         pendaftar: { select: pendaftarPilihanProdiSelect },
      },
   });
};

/** Prodi harus dibuka pada periode dan jenis program pendaftar (`program_studi_pendaftaran`). */
export const isProgramStudiDibukaRepository = async (
   prisma: PrismaClient,
   filter: { id_periode_pendaftaran: string; id_jenis_program_periode_pendaftaran: string; id_program_studi: string },
) => {
   const total = await prisma.program_studi_pendaftaran.count({ where: filter });

   return total > 0;
};

/** Prodi sudah dipilih pendaftar pada pilihan lain; `excludeId` untuk mengabaikan baris yang sedang diubah. */
export const isProgramStudiDipilihRepository = async (
   prisma: PrismaClient,
   filter: { id_pendaftar: string; id_program_studi: string; excludeId?: string },
) => {
   const total = await prisma.pilihan_prodi_pendaftar.count({
      where: {
         id_pendaftar: filter.id_pendaftar,
         id_program_studi: filter.id_program_studi,
         ...(filter.excludeId ? { NOT: { id: filter.excludeId } } : {}),
      },
   });

   return total > 0;
};

/**
 * Nomor pilihan diberikan otomatis: nomor terbesar milik pendaftar + 1.
 * Mengembalikan `null` jika pendaftar sudah punya `jumlah_pilihan` pilihan (batas maksimal jenis program).
 */
export const createPilihanProdiRepository = async (
   prisma: PrismaClient,
   input: PilihanProdiPendaftarDataPayload & { id_pendaftar: string; id_periode_pendaftaran: string },
   jumlah_pilihan: number,
) => {
   return await prisma.$transaction(async (tx) => {
      const { _count, _max } = await tx.pilihan_prodi_pendaftar.aggregate({
         where: { id_pendaftar: input.id_pendaftar },
         _count: { _all: true },
         _max: { pilihan_ke: true },
      });
      if (_count._all >= jumlah_pilihan) return null;

      return await tx.pilihan_prodi_pendaftar.create({
         data: { ...input, pilihan_ke: Number(_max.pilihan_ke ?? 0) + 1, create_at: new Date() },
         select: pilihanProdiPendaftarSelectFields,
      });
   });
};

/** Id semua pilihan milik pendaftar. */
export const getIdPilihanProdiOfPendaftarRepository = async (prisma: PrismaClient, id_pendaftar: string) => {
   const rows = await prisma.pilihan_prodi_pendaftar.findMany({
      where: { id_pendaftar },
      select: { id: true },
   });

   return rows.map((row) => row.id);
};

/** Nomor pilihan diganti sesuai posisi id pada `urutan` (indeks 0 = pilihan ke-1), dalam satu transaksi. */
export const updateUrutanPilihanProdiRepository = async (
   prisma: PrismaClient,
   input: { id_pendaftar: string; urutan: string[]; user_modified?: string },
) => {
   const update_at = new Date();

   await prisma.$transaction(
      input.urutan.map((id, index) =>
         prisma.pilihan_prodi_pendaftar.updateMany({
            where: { id, id_pendaftar: input.id_pendaftar },
            data: { pilihan_ke: index + 1, update_at, user_modified: input.user_modified },
         }),
      ),
   );
};

/** Mengembalikan jumlah baris yang diperbarui (0 jika id tidak ditemukan). */
export const updatePilihanProdiRepository = async (prisma: PrismaClient, id: string, payload: PilihanProdiPendaftarDataPayload) => {
   const { count } = await prisma.pilihan_prodi_pendaftar.updateMany({
      where: { id },
      data: { ...payload, update_at: new Date() },
   });

   return count;
};

/**
 * Hasil hapus: `not_found` jika id tidak ditemukan; `minimal` jika sisa pilihan akan kurang dari
 * `jumlah_pilihan_wajib` jenis program pendaftar (baris tidak dihapus).
 * Pilihan sesudahnya dinaikkan satu nomor agar urutan pilihan tetap 1..n tanpa celah.
 */
export const deletePilihanProdiRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.$transaction(async (tx) => {
      const pilihan = await tx.pilihan_prodi_pendaftar.findUnique({
         where: { id },
         select: {
            id_pendaftar: true,
            pilihan_ke: true,
            pendaftar: { select: { jenis_program_periode_pendaftaran: { select: { jumlah_pilihan_wajib: true } } } },
         },
      });
      if (!pilihan) return { status: "not_found" } as const;

      const wajib = Number(pilihan.pendaftar.jenis_program_periode_pendaftaran.jumlah_pilihan_wajib);
      const total = await tx.pilihan_prodi_pendaftar.count({ where: { id_pendaftar: pilihan.id_pendaftar } });
      if (total <= wajib) return { status: "minimal", wajib } as const;

      const { count } = await tx.pilihan_prodi_pendaftar.deleteMany({ where: { id } });
      if (count === 0) return { status: "not_found" } as const;

      await tx.pilihan_prodi_pendaftar.updateMany({
         where: { id_pendaftar: pilihan.id_pendaftar, pilihan_ke: { gt: pilihan.pilihan_ke } },
         data: { pilihan_ke: { decrement: 1 } },
      });

      return { status: "deleted" } as const;
   });
};

/** Ayah, ibu, dan wali pendaftar (1:1, kunci `id_pendaftar`). */
export type JenisKeluarga = "ayah" | "ibu" | "wali";

type KolomServer = "id" | "id_pendaftar" | "create_at" | "update_at";
export type AyahPendaftarPayload = Omit<Prisma.ayah_pendaftarUncheckedCreateInput, KolomServer>;
export type IbuPendaftarPayload = Omit<Prisma.ibu_pendaftarUncheckedCreateInput, KolomServer>;
export type WaliPendaftarPayload = Omit<Prisma.wali_pendaftarUncheckedCreateInput, KolomServer>;

export type KeluargaPayload =
   | { jenis: "ayah"; data: AyahPendaftarPayload }
   | { jenis: "ibu"; data: IbuPendaftarPayload }
   | { jenis: "wali"; data: WaliPendaftarPayload };

const selectReferensiKeluarga = {
   jenjang_pend: { select: { id: true, nama: true } },
   pekerjaan: { select: { id: true, nama: true } },
   penghasilan: { select: { id: true, nama: true } },
} as const;

const selectOrangTua = {
   id: true,
   id_pendaftar: true,
   nik: true,
   nama: true,
   tanggal_lahir: true,
   id_pendidikan: true,
   id_pekerjaan: true,
   id_penghasilan: true,
   id_kebutuhan_khusus: true,
   ...selectReferensiKeluarga,
   kebutuhan_khusus: { select: { id: true, nama: true } },
} as const;

const selectWali = {
   id: true,
   id_pendaftar: true,
   nama: true,
   tanggal_lahir: true,
   id_pendidikan: true,
   id_pekerjaan: true,
   id_penghasilan: true,
   ...selectReferensiKeluarga,
} as const;

/** Data keluarga pendaftar; tiap bagian `null` bila belum diisi. */
export const getKeluargaRepository = async (prisma: PrismaClient, id_pendaftar: string) => {
   const [ayah, ibu, wali] = await Promise.all([
      prisma.ayah_pendaftar.findUnique({ where: { id_pendaftar }, select: selectOrangTua }),
      prisma.ibu_pendaftar.findUnique({ where: { id_pendaftar }, select: selectOrangTua }),
      prisma.wali_pendaftar.findUnique({ where: { id_pendaftar }, select: selectWali }),
   ]);

   return { ayah, ibu, wali };
};

/** Simpan ayah/ibu/wali: dibuat bila belum ada, diperbarui bila sudah ada (unik per `id_pendaftar`). */
/** Menerima PrismaClient maupun klien transaksi (`$transaction`). */
export const upsertKeluargaRepository = async (
   prisma: Pick<PrismaClient, "ayah_pendaftar" | "ibu_pendaftar" | "wali_pendaftar">,
   id_pendaftar: string,
   payload: KeluargaPayload,
) => {
   const now = new Date();

   switch (payload.jenis) {
      case "ayah":
         return await prisma.ayah_pendaftar.upsert({
            where: { id_pendaftar },
            create: { ...payload.data, id_pendaftar, create_at: now },
            update: { ...payload.data, update_at: now },
            select: { id: true },
         });
      case "ibu":
         return await prisma.ibu_pendaftar.upsert({
            where: { id_pendaftar },
            create: { ...payload.data, id_pendaftar, create_at: now },
            update: { ...payload.data, update_at: now },
            select: { id: true },
         });
      case "wali":
         return await prisma.wali_pendaftar.upsert({
            where: { id_pendaftar },
            create: { ...payload.data, id_pendaftar, create_at: now },
            update: { ...payload.data, update_at: now },
            select: { id: true },
         });
   }
};

export const isPendaftarAdaRepository = async (prisma: PrismaClient, id: string) => {
   const total = await prisma.pendaftar.count({ where: { id } });

   return total > 0;
};

/** Pendidikan terakhir pendaftar (1:1, kunci `id_pendaftar`). */
export type PendidikanPendaftarPayload = Omit<Prisma.pendidikan_pendaftarUncheckedCreateInput, "id_pendaftar">;

const selectPendidikan = {
   id_pendaftar: true,
   id_jenjang_pend: true,
   id_wilayah: true,
   id_jenis_institusi: true,
   jenjang_pend: { select: { id: true, nama: true } },
   jenis_institusi: { select: { id: true, nama: true, id_jenjang_pend: true } },
   wilayah: { select: selectWilayah },
   id_sekolah: true,
   nama_jurusan: true,
   nisn: true,
   nilai_un: true,
   tahun_lulus: true,
   id_all_pt: true,
   id_all_prodi: true,
   nim: true,
   ipk: true,
   sks: true,
   sekolah: { select: { id: true, npsn: true, nama: true } },
   all_pt: { select: { id: true, kode: true, nama: true } },
   all_prodi: { select: { id_prodi: true, kode_program_studi: true, nama_program_studi: true, nama_jenjang_pendidikan: true } },
} as const;

/**
 * Data pendidikan pendaftar; `pendidikan` bernilai `null` bila belum diisi. Dibungkus objek karena
 * `data: null` diserialisasi menjadi `{}` oleh skema respons.
 */
export const getPendidikanRepository = async (prisma: PrismaClient, id_pendaftar: string) => {
   const pendidikan = await prisma.pendidikan_pendaftar.findUnique({
      where: { id_pendaftar },
      select: selectPendidikan,
   });

   return { pendidikan };
};

/** Simpan pendidikan: dibuat bila belum ada, diperbarui bila sudah ada (unik per `id_pendaftar`). */
export const upsertPendidikanRepository = async (prisma: PrismaClient, id_pendaftar: string, payload: PendidikanPendaftarPayload) => {
   return await prisma.pendidikan_pendaftar.upsert({
      where: { id_pendaftar },
      create: { ...payload, id_pendaftar },
      update: payload,
      select: { id_pendaftar: true },
   });
};

/** Jenjang pendidikan milik jenis institusi; `null` bila jenis institusi tidak ditemukan. */
export const getJenjangOfJenisInstitusiRepository = async (prisma: PrismaClient, id: string) => {
   const jenisInstitusi = await prisma.jenis_institusi.findUnique({
      where: { id },
      select: { id_jenjang_pend: true },
   });

   return jenisInstitusi?.id_jenjang_pend ?? null;
};

/**
 * Tingkat studi periode pendaftaran pendaftar beserta jenjang pendidikan asal yang diterima
 * (tabel `tingkat_pend_jenjang_pend`); `null` bila pendaftar tidak ditemukan.
 */
export const getJenjangDiterimaRepository = async (prisma: PrismaClient, id_pendaftar: string) => {
   const pendaftar = await prisma.pendaftar.findUnique({
      where: { id: id_pendaftar },
      select: {
         tanggal_lahir: true,
         periode_pendaftaran: {
            select: {
               tingkat_pend: {
                  select: {
                     id: true,
                     jenjang: true,
                     keterangan: true,
                     tingkat_pend_jenjang_pend: { select: { id_jenjang_pend: true } },
                  },
               },
            },
         },
      },
   });

   if (!pendaftar) return null;

   const { tingkat_pend_jenjang_pend, ...tingkat_pend } = pendaftar.periode_pendaftaran.tingkat_pend;

   return {
      tingkat_pend,
      id_jenjang_pend: tingkat_pend_jenjang_pend.map((item) => item.id_jenjang_pend),
      tanggal_lahir: pendaftar.tanggal_lahir,
   };
};

/**
 * Opsi form pendidikan: jenjang yang diterima tingkat studi periode pendaftar, dan jenis institusi jenjang tersebut
 * beserta `id_jenjang_pend` agar daftar jenis institusi dapat disaring per jenjang di frontend.
 */
export const getPendidikanFormOptionsRepository = async (prisma: PrismaClient, id_jenjang_pend: number[]) => {
   const [jenjang_pend, jenis_institusi] = await Promise.all([
      prisma.jenjang_pend.findMany({
         where: { id: { in: id_jenjang_pend } },
         select: { id: true, nama: true },
         orderBy: { id: "asc" },
      }),
      prisma.jenis_institusi.findMany({
         where: { id_jenjang_pend: { in: id_jenjang_pend } },
         select: { id: true, nama: true, id_jenjang_pend: true },
         orderBy: [{ id_jenjang_pend: "asc" }, { nama: "asc" }],
      }),
   ]);

   return { jenjang_pend, jenis_institusi };
};

/** Pencarian sekolah asal berdasarkan nama atau NPSN (maksimal 10 hasil). */
export const cariSekolahRepository = async (prisma: PrismaClient, query: string) => {
   return await prisma.sekolah.findMany({
      take: 10,
      where: {
         OR: [{ nama: { contains: query, mode: "insensitive" } }, { npsn: { startsWith: query } }],
      },
      select: { id: true, npsn: true, nama: true },
      orderBy: { nama: "asc" },
   });
};

/** Pencarian perguruan tinggi asal berdasarkan nama, nama singkat, atau kode (maksimal 10 hasil). */
export const cariPerguruanTinggiRepository = async (prisma: PrismaClient, query: string) => {
   return await prisma.all_pt.findMany({
      take: 10,
      where: {
         OR: [
            { nama: { contains: query, mode: "insensitive" } },
            { nama_singkat: { contains: query, mode: "insensitive" } },
            { kode: { startsWith: query } },
         ],
      },
      select: { id: true, kode: true, nama: true },
      orderBy: { nama: "asc" },
   });
};

/** Seluruh program studi milik satu perguruan tinggi. */
export const getProdiPerguruanTinggiRepository = async (prisma: PrismaClient, id_all_pt: string) => {
   return await prisma.all_prodi.findMany({
      where: { id_perguruan_tinggi: id_all_pt },
      select: { id_prodi: true, kode_program_studi: true, nama_program_studi: true, nama_jenjang_pendidikan: true },
      orderBy: [{ nama_program_studi: "asc" }, { nama_jenjang_pendidikan: "asc" }],
   });
};

/** Perguruan tinggi pemilik program studi; `null` bila program studi tidak ditemukan. */
export const getPerguruanTinggiOfProdiRepository = async (prisma: PrismaClient, id_prodi: string) => {
   const prodi = await prisma.all_prodi.findUnique({
      where: { id_prodi },
      select: { id_perguruan_tinggi: true },
   });

   return prodi?.id_perguruan_tinggi ?? null;
};

import { Prisma, PrismaClient } from "../../../../generated/prisma/client";
import { DateHelper } from "../../helpers/date";
import { statusDaftarUlang } from "../daftar-ulang/aturan";
import { getPenetapanRepository } from "../kelulusan/repository";
import { getTahapanRepository } from "../pengaturan/periode-pendaftaran/kelulusan";
import { hitungSiapFinalisasiRepository } from "../seleksi/kelengkapan-syarat/repository";
import { getIdPendaftarByStatusVerifikasiRepository, getStatusVerifikasiPendaftarRepository } from "../pendaftar/repository";
import {
   labelPeriode,
   SQL_LINGKUP_ODS,
   statusSeleksi,
   tahapanBisaDiisi,
   tahapSeleksi,
   whereCari,
   whereLingkupOds,
   wherePeminat,
   wherePendaftarOds,
   whereVerifikasi,
   type FilterOds,
   type TahapSeleksi,
} from "./aturan";

export type Halaman = { take: number; skip: number };

const selectPeriode = { select: { periode: { select: { nama: true } }, jalur_pendaftaran: { select: { nama: true } } } } as const;

const selectBaris = {
   id: true,
   kode_pendaftar: true,
   nama_mahasiswa: true,
   handphone: true,
   telepon: true,
   email: true,
   tanggal_daftar: true,
   periode_pendaftaran: selectPeriode,
} as const;

const selectProdi = { select: { nama: true, tingkat_pend: { select: { jenjang: true } } } } as const;

const namaProdi = (p: { nama: string; tingkat_pend: { jenjang: string } }) => `${p.tingkat_pend.jenjang} - ${p.nama}`;

export const getOpsiRepository = async (prisma: PrismaClient) => {
   const [periode, prodi] = await Promise.all([
      prisma.periode_pendaftaran.findMany({
         where: { proses_seleksi: "ODS" },
         select: { id: true, ...selectPeriode.select },
         orderBy: [{ id_periode: "desc" }, { tanggal_mulai: "desc" }],
      }),
      prisma.program_studi.findMany({
         where: { pilihan_prodi_pendaftar: { some: { periode_pendaftaran: { proses_seleksi: "ODS" } } } },
         select: { id: true, ...selectProdi.select },
         orderBy: [{ tingkat_pend: { jenjang: "asc" } }, { nama: "asc" }],
      }),
   ]);
   return {
      periode: periode.map((r) => ({ value: r.id, label: labelPeriode(r), periode_akademik: r.periode.nama })),
      prodi: prodi.map((r) => ({ value: r.id, label: namaProdi(r) })),
   };
};

export const getPeminatRepository = async (prisma: PrismaClient, f: FilterOds, { take, skip }: Partial<Halaman> = {}) => {
   const where = wherePeminat(f);
   const [rows, total] = await Promise.all([
      prisma.pendaftar.findMany({
         where,
         select: {
            ...selectBaris,
            aktif: true,
            status_bayar_formulir: true,
            sudah_dihubungi: true,
            sumber: true,
            pilihan_prodi_pendaftar: { select: { pilihan_ke: true, program_studi: selectProdi }, orderBy: { pilihan_ke: "asc" } },
         },
         orderBy: [{ tanggal_daftar: "desc" }, { kode_pendaftar: "desc" }],
         take,
         skip,
      }),
      prisma.pendaftar.count({ where }),
   ]);
   return {
      data: rows.map(({ periode_pendaftaran, pilihan_prodi_pendaftar, ...r }) => ({
         ...r,
         periode: labelPeriode(periode_pendaftaran),
         pilihan_prodi: pilihan_prodi_pendaftar.map((p) => ({ pilihan_ke: Number(p.pilihan_ke), nama: namaProdi(p.program_studi) })),
      })),
      total,
   };
};

export const getPendaftarOdsRepository = async (prisma: PrismaClient, f: FilterOds, { take, skip }: Halaman) => {
   const idTerverifikasi = f.verifikasi
      ? await getIdPendaftarByStatusVerifikasiRepository(prisma, "TERVERIFIKASI", f.id_periode_pendaftaran, [SQL_LINGKUP_ODS])
      : [];
   const where = { ...wherePendaftarOds(f), ...whereVerifikasi(f.verifikasi, idTerverifikasi) };
   const [rows, total] = await Promise.all([
      prisma.pendaftar.findMany({
         where,
         select: { ...selectBaris, finalisasi_data: true },
         orderBy: [{ tanggal_daftar: "desc" }, { kode_pendaftar: "desc" }],
         take,
         skip,
      }),
      prisma.pendaftar.count({ where }),
   ]);
   const status = await getStatusVerifikasiPendaftarRepository(
      prisma,
      rows.map((r) => r.id),
   );
   return {
      data: rows.map(({ periode_pendaftaran, ...r }) => ({
         ...r,
         periode: labelPeriode(periode_pendaftaran),
         status_verifikasi: status.get(r.id) ?? "BELUM_FINALISASI",
      })),
      total,
   };
};

/** Ubah penanda dihubungi; `false` bila pendaftar tidak ada atau bukan periode ODS. */
export const ubahDihubungiRepository = async (prisma: PrismaClient, id: string, sudah_dihubungi: "IYA" | "TIDAK") => {
   const { count } = await prisma.pendaftar.updateMany({
      where: { id, periode_pendaftaran: { proses_seleksi: "ODS" } },
      data: { sudah_dihubungi },
   });
   return count > 0;
};

/** Tahapan seleksi dan status kunci nilai per jenis program periode; dimuat sekali per jenis program dalam satu halaman. */
const muatTahapan = async (prisma: PrismaClient, jpp: { id: string; id_periode_pendaftaran: string }[]) => {
   const hasil = await Promise.all(
      jpp.map(async (j) => {
         const [tahapan, penetapan] = await Promise.all([getTahapanRepository(prisma, j), getPenetapanRepository(prisma, j.id)]);
         return [
            j.id,
            {
               tahapan: tahapan.filter(tahapanBisaDiisi),
               terkunci: penetapan?.terkunci ?? false,
               ditetapkan: Boolean(penetapan?.kelulusan_ditetapkan_pada),
               diumumkan: penetapan?.diumumkan ?? false,
            },
         ] as const;
      }),
   );
   return new Map(hasil);
};

/**
 * Peserta seleksi ODS: berkas wajib sudah valid semua (TERVERIFIKASI), aktif, dan sudah bayar formulir,
 * sehingga selalu bagian dari tab Pendaftar.
 */
export const getPesertaSeleksiRepository = async (prisma: PrismaClient, f: FilterOds, { take, skip }: Halaman) => {
   const ids = await getIdPendaftarByStatusVerifikasiRepository(prisma, "TERVERIFIKASI", f.id_periode_pendaftaran, [SQL_LINGKUP_ODS]);
   if (ids.length === 0) return { data: [], total: 0 };
   const where = { id: { in: ids }, aktif: "IYA" as const, status_bayar_formulir: "IYA" as const, ...whereCari(f.search) };
   const [rows, total] = await Promise.all([
      prisma.pendaftar.findMany({
         where,
         select: {
            ...selectBaris,
            id_periode_pendaftaran: true,
            id_jenis_program_periode_pendaftaran: true,
            jenis_program_periode_pendaftaran: { select: { jenis_program: { select: { nama: true } } } },
            nilai_seleksi_pendaftar: { select: { id_jadwal_seleksi_pendaftaran: true, hadir: true, nilai: true } },
         },
         orderBy: [{ tanggal_daftar: "desc" }, { kode_pendaftar: "desc" }],
         take,
         skip,
      }),
      prisma.pendaftar.count({ where }),
   ]);
   const jpp = [...new Map(rows.map((r) => [r.id_jenis_program_periode_pendaftaran, { id: r.id_jenis_program_periode_pendaftaran, id_periode_pendaftaran: r.id_periode_pendaftaran }])).values()];
   const tahapanPerJpp = await muatTahapan(prisma, jpp);

   return {
      data: rows.map((r) => {
         const info = tahapanPerJpp.get(r.id_jenis_program_periode_pendaftaran);
         const nilai = new Map(r.nilai_seleksi_pendaftar.map((n) => [n.id_jadwal_seleksi_pendaftaran, n]));
         const tahapan = (info?.tahapan ?? []).map((t) => {
            const n = nilai.get(t.id_jadwal);
            return {
               id_jadwal: t.id_jadwal,
               nama: t.nama,
               bernilai: t.bernilai,
               wajib: t.wajib,
               hadir: n ? n.hadir === "IYA" : null,
               nilai: n?.nilai == null ? null : Number(n.nilai),
            };
         });
         return {
            id: r.id,
            kode_pendaftar: r.kode_pendaftar,
            nama_mahasiswa: r.nama_mahasiswa,
            handphone: r.handphone,
            telepon: r.telepon,
            email: r.email,
            periode: labelPeriode(r.periode_pendaftaran),
            jenis_program: r.jenis_program_periode_pendaftaran.jenis_program.nama,
            terkunci: info?.terkunci ?? false,
            status_seleksi: statusSeleksi(tahapan),
            tahapan,
         };
      }),
      total,
   };
};

/** Pendaftar ODS yang sudah mengonfirmasi daftar ulang. */
export const getDaftarUlangOdsRepository = async (prisma: PrismaClient, f: FilterOds, { take, skip }: Halaman) => {
   const where = { ...whereLingkupOds(f), daftar_ulang_pendaftar: { isNot: null } };
   const [rows, total] = await Promise.all([
      prisma.pendaftar.findMany({
         where,
         select: {
            ...selectBaris,
            daftar_ulang_pendaftar: {
               select: {
                  dikonfirmasi_pada: true,
                  lunas_pada: true,
                  nim: true,
                  program_studi_pendaftaran: { select: { program_studi: { select: { nama: true } } } },
               },
            },
         },
         orderBy: { daftar_ulang_pendaftar: { dikonfirmasi_pada: "desc" } },
         take,
         skip,
      }),
      prisma.pendaftar.count({ where }),
   ]);
   return {
      data: rows.map(({ periode_pendaftaran, daftar_ulang_pendaftar: du, tanggal_daftar: _t, ...r }) => ({
         ...r,
         periode: labelPeriode(periode_pendaftaran),
         prodi: du?.program_studi_pendaftaran.program_studi.nama ?? "",
         dikonfirmasi_pada: du?.dikonfirmasi_pada ?? null,
         status: statusDaftarUlang(du ?? null),
         nim: du?.nim ?? null,
      })),
      total,
   };
};

const HITUNG_TAHAP_AWAL: Record<TahapSeleksi, number> = {
   PERLU_DIJADWALKAN: 0,
   PERLU_DINILAI: 0,
   PERLU_DILULUSKAN: 0,
   MENUNGGU_PENGUMUMAN: 0,
   TIDAK_LULUS: 0,
   LULUS: 0,
};

/** Jumlah peserta seleksi per tahap; yang sudah konfirmasi daftar ulang tidak ikut karena punya hitungan sendiri. */
const hitungTahapSeleksi = async (prisma: PrismaClient, ids: string[]) => {
   const hasil = { ...HITUNG_TAHAP_AWAL };
   if (ids.length === 0) return hasil;

   const rows = await prisma.pendaftar.findMany({
      where: { id: { in: ids }, daftar_ulang_pendaftar: { is: null } },
      select: {
         id_periode_pendaftaran: true,
         id_jenis_program_periode_pendaftaran: true,
         pilihan_prodi_pendaftar: { select: { status_lulus: true } },
         nilai_seleksi_pendaftar: { select: { id_jadwal_seleksi_pendaftaran: true, hadir: true, nilai: true } },
      },
   });
   const jpp = new Map(rows.map((r) => [r.id_jenis_program_periode_pendaftaran, r.id_periode_pendaftaran]));
   const infoPerJpp = await muatTahapan(
      prisma,
      [...jpp].map(([id, id_periode_pendaftaran]) => ({ id, id_periode_pendaftaran })),
   );

   for (const r of rows) {
      const info = infoPerJpp.get(r.id_jenis_program_periode_pendaftaran);
      const nilai = new Map(r.nilai_seleksi_pendaftar.map((n) => [n.id_jadwal_seleksi_pendaftaran, n]));
      const tahap = tahapSeleksi({
         tahapan: (info?.tahapan ?? []).map((t) => {
            const n = nilai.get(t.id_jadwal);
            return { bernilai: t.bernilai, hadir: n ? n.hadir === "IYA" : null, nilai: n?.nilai == null ? null : Number(n.nilai) };
         }),
         status_lulus: r.pilihan_prodi_pendaftar.map((p) => p.status_lulus),
         ditetapkan: info?.ditetapkan ?? false,
         diumumkan: info?.diumumkan ?? false,
      });
      hasil[tahap] += 1;
   }
   return hasil;
};

/** Angka semua kartu statistik One Day Service untuk satu periode pendaftaran ODS atau seluruhnya. */
export const getRingkasanRepository = async (prisma: PrismaClient, id_periode_pendaftaran?: string) => {
   const lingkup = { id_periode_pendaftaran };
   const pendaftar = wherePendaftarOds(lingkup);
   const syaratPendaftar = [SQL_LINGKUP_ODS, Prisma.sql`p.aktif = 'IYA'`, Prisma.sql`p.status_bayar_formulir = 'IYA'`];
   const lingkupSql = Prisma.join(
      [...syaratPendaftar, ...(id_periode_pendaftaran ? [Prisma.sql`p.id_periode_pendaftaran = ${id_periode_pendaftaran}::uuid`] : [])],
      " AND ",
   );
   const hitung = (where: Prisma.pendaftarWhereInput) => prisma.pendaftar.count({ where });
   const idStatus = (status: "PERLU_VERIFIKASI" | "MENUNGGU_PERBAIKAN" | "TERVERIFIKASI") =>
      getIdPendaftarByStatusVerifikasiRepository(prisma, status, id_periode_pendaftaran, syaratPendaftar);

   const [
      belum_dihubungi,
      sudah_dihubungi,
      siap_didaftarkan,
      sudah_didaftarkan,
      belum_bayar_formulir,
      akun_belum_aktif,
      belum_finalisasi,
      berkas_ditolak,
      belum_bayar_daftar_ulang,
      sudah_daftar_ulang,
      perluVerifikasi,
      menungguPerbaikan,
      tahap,
   ] = await Promise.all([
      hitung(wherePeminat({ ...lingkup, sudah_dihubungi: "TIDAK" })),
      hitung(wherePeminat({ ...lingkup, sudah_dihubungi: "IYA" })),
      hitungSiapFinalisasiRepository(prisma, lingkupSql),
      hitung(pendaftar),
      hitung(wherePeminat({ ...lingkup, status_akun: "BELUM_BAYAR" })),
      hitung(wherePeminat({ ...lingkup, status_akun: "BELUM_AKTIF" })),
      hitung({ ...pendaftar, finalisasi_data: "TIDAK" }),
      hitung({
         ...pendaftar,
         OR: [{ berkas_pendaftar: { some: { status_verifikasi: "TIDAK_VALID" } } }, { status_verifikasi_foto: "TIDAK_VALID" }],
      }),
      hitung({ ...whereLingkupOds(lingkup), daftar_ulang_pendaftar: { is: { lunas_pada: null } } }),
      hitung({ ...whereLingkupOds(lingkup), daftar_ulang_pendaftar: { is: { lunas_pada: { not: null } } } }),
      idStatus("PERLU_VERIFIKASI"),
      idStatus("MENUNGGU_PERBAIKAN"),
      idStatus("TERVERIFIKASI").then((ids) => hitungTahapSeleksi(prisma, ids)),
   ]);

   return {
      belum_dihubungi,
      sudah_dihubungi,
      siap_didaftarkan,
      sudah_didaftarkan,
      belum_bayar_formulir,
      akun_belum_aktif,
      belum_finalisasi,
      perlu_verifikasi: perluVerifikasi.length,
      menunggu_perbaikan: menungguPerbaikan.length,
      berkas_ditolak,
      perlu_dijadwalkan: tahap.PERLU_DIJADWALKAN,
      perlu_dinilai: tahap.PERLU_DINILAI,
      perlu_diluluskan: tahap.PERLU_DILULUSKAN,
      tidak_lulus: tahap.TIDAK_LULUS,
      menunggu_pengumuman: tahap.MENUNGGU_PENGUMUMAN,
      belum_bayar_daftar_ulang,
      sudah_daftar_ulang,
   };
};

const LABEL_SUMBER = { PORTAL: "Portal PMB", ADMIN: "Admin PMB", IMPORT: "Import Excel", LAINNYA: "Lainnya" } as const;

/** Semua peminat yang lolos filter, tanpa paging, dalam bentuk `eksporPeminat`. */
export const getBarisEksporPeminatRepository = async (prisma: PrismaClient, f: FilterOds) => {
   const { data } = await getPeminatRepository(prisma, f);
   return data.map((r) => ({
      kode: r.kode_pendaftar,
      nama: r.nama_mahasiswa,
      sumber: LABEL_SUMBER[r.sumber],
      tanggal: DateHelper.toISODate(r.tanggal_daftar) ?? "",
      periode: r.periode,
      prodi: r.pilihan_prodi.map((p) => p.nama).join(" · "),
      handphone: r.handphone ?? r.telepon ?? "",
      email: r.email ?? "",
      akun: r.aktif === "TIDAK" ? "Belum aktif" : "Aktif",
      bayar: r.status_bayar_formulir === "IYA" ? "Sudah" : "Belum",
      dihubungi: r.sudah_dihubungi === "IYA" ? "Sudah" : "Belum",
   }));
};

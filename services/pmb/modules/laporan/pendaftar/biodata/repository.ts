import { Prisma, type PrismaClient } from "../../../../../../generated/prisma/client";
import { getIdPendaftarByStatusVerifikasiRepository, getStatusVerifikasiPendaftarRepository } from "../../../pendaftar/repository";
import { DateHelper } from "../../../../helpers/date";
import { alamatLaporan, tanggalLaporan, whereBiodata, wherePeriode, type FilterBiodata } from "./aturan";
import { GRUP_KOLOM, KOLOM_BAWAAN, namaProdi, selectUntuk, selectWali, type BarisLaporan, type Kolom } from "./kolom";

const nama = { select: { nama: true } } as const;
const selectProdi = { select: { nama: true, tingkat_pend: { select: { jenjang: true } } } } as const;

/** Kecamatan, kabupaten/kota, lalu provinsi. */
const selectWilayah = { select: { nama: true, wilayah: { select: { nama: true, wilayah: nama } } } } as const;

/** Pilihan filter (hanya nilai yang dipakai periode pendaftaran atau pendaftar) dan daftar kolom ekspor. */
export const getOpsiRepository = async (prisma: PrismaClient) => {
   const dipakai = { periode_pendaftaran: { some: {} } } as const;
   const pilih = { id: true, nama: true } as const;
   const [periode, jalur, gelombang, sistem, seleksi, prodi] = await Promise.all([
      prisma.periode.findMany({ where: dipakai, select: { id_periode: true, nama: true }, orderBy: { id_periode: "desc" } }),
      prisma.jalur_pendaftaran.findMany({ where: dipakai, select: pilih, orderBy: { nama: "asc" } }),
      prisma.gelombang.findMany({ where: dipakai, select: pilih, orderBy: { nama: "asc" } }),
      prisma.sistem_kuliah.findMany({ where: dipakai, select: pilih, orderBy: { nama: "asc" } }),
      prisma.jenis_seleksi.findMany({ where: { seleksi_pendaftaran: { some: {} } }, select: pilih, orderBy: { nama: "asc" } }),
      prisma.program_studi.findMany({
         where: { pilihan_prodi_pendaftar: { some: {} } },
         select: { id: true, ...selectProdi.select },
         orderBy: [{ tingkat_pend: { jenjang: "asc" } }, { nama: "asc" }],
      }),
   ]);
   const keOpsi = (rows: { id: string | number; nama: string }[]) => rows.map((r) => ({ value: String(r.id), label: r.nama }));
   return {
      periode: periode.map((r) => ({ value: String(r.id_periode), label: r.nama })),
      jalur_pendaftaran: keOpsi(jalur),
      gelombang: keOpsi(gelombang),
      sistem_kuliah: keOpsi(sistem),
      jenis_seleksi: keOpsi(seleksi),
      program_studi: prodi.map((r) => ({ value: r.id, label: namaProdi(r) })),
      kolom_ekspor: GRUP_KOLOM.map((g) => ({ grup: g.grup, kolom: g.kolom.map((k) => ({ value: k.kunci, label: k.label })) })),
      kolom_bawaan: KOLOM_BAWAAN,
   };
};

/**
 * Where lengkap termasuk tahap pemeriksaan berkas. Tahap itu dihitung dari beberapa tabel lewat SQL bersama
 * (alasannya di `statusVerifikasiSql`), dibatasi periode pendaftaran yang lolos filter agar tidak menghitung semua pendaftar.
 */
const susunWhere = async (prisma: PrismaClient, f: FilterBiodata): Promise<Prisma.pendaftarWhereInput> => {
   const where = whereBiodata(f);
   if (f.status !== "PERLU_VERIFIKASI" && f.status !== "MENUNGGU_PERBAIKAN" && f.status !== "TERVERIFIKASI") return where;
   const periode = wherePeriode(f);
   const lingkup = periode
      ? [
           Prisma.sql`p.id_periode_pendaftaran = ANY(${(await prisma.periode_pendaftaran.findMany({ where: periode, select: { id: true } })).map((r) => r.id)}::uuid[])`,
        ]
      : [];
   return { ...where, id: { in: await getIdPendaftarByStatusVerifikasiRepository(prisma, f.status, undefined, lingkup) } };
};

const selectBiodata = {
   id: true,
   foto_link_view: true,
   kode_pendaftar: true,
   nama_mahasiswa: true,
   jenis_kelamin: true,
   nik: true,
   nisn: true,
   jalan: true,
   dusun: true,
   rt: true,
   rw: true,
   kelurahan: true,
   wilayah: selectWilayah,
   telepon: true,
   handphone: true,
   email: true,
   tanggal_daftar: true,
   periode_pendaftaran: { select: { periode: nama, gelombang: nama, jalur_pendaftaran: nama, sistem_kuliah: nama } },
   pilihan_prodi_pendaftar: { select: { pilihan_ke: true, status_lulus: true, program_studi: selectProdi }, orderBy: { pilihan_ke: "asc" } },
   daftar_ulang_pendaftar: { select: { lunas_pada: true } },
} as const satisfies Prisma.pendaftarSelect;

const keBaris = (r: Prisma.pendaftarGetPayload<{ select: typeof selectBiodata }>) => ({
   id: r.id,
   foto_ada: Boolean(r.foto_link_view),
   kode_pendaftar: r.kode_pendaftar,
   nama: r.nama_mahasiswa,
   periode: r.periode_pendaftaran.periode.nama,
   jalur: r.periode_pendaftaran.jalur_pendaftaran.nama,
   gelombang: r.periode_pendaftaran.gelombang.nama,
   sistem_kuliah: r.periode_pendaftaran.sistem_kuliah.nama,
   pilihan_prodi: r.pilihan_prodi_pendaftar.map((p) => ({
      pilihan_ke: Number(p.pilihan_ke),
      nama: namaProdi(p.program_studi),
      lulus: p.status_lulus === "DITERIMA",
   })),
   jenis_kelamin: r.jenis_kelamin === "L" ? "Laki-laki" : "Perempuan",
   nik: r.nik,
   nisn: r.nisn,
   handphone: r.handphone || r.telepon || "",
   email: r.email,
   alamat: alamatLaporan(r),
   kecamatan: r.wilayah.nama ?? "",
   kabupaten: r.wilayah.wilayah?.nama ?? "",
   provinsi: r.wilayah.wilayah?.wilayah?.nama ?? "",
   tanggal_daftar: tanggalLaporan(r.tanggal_daftar),
   // Waktu pelunasan, sama dengan penentu "sudah daftar ulang" di halaman lain; diubah ke tanggal WIB.
   tanggal_daftar_ulang: tanggalLaporan(DateHelper.toISODate(r.daftar_ulang_pendaftar?.lunas_pada)),
});

const URUTAN = [{ tanggal_daftar: "desc" }, { kode_pendaftar: "desc" }] satisfies Prisma.pendaftarOrderByWithRelationInput[];

export const getBiodataRepository = async (prisma: PrismaClient, f: FilterBiodata, halaman: { take: number; skip: number }) => {
   const where = await susunWhere(prisma, f);
   const [rows, total] = await Promise.all([
      prisma.pendaftar.findMany({ where, select: selectBiodata, orderBy: URUTAN, ...halaman }),
      prisma.pendaftar.count({ where }),
   ]);
   return { data: rows.map(keBaris), total };
};

/** Semua baris sesuai filter, hanya dengan data yang dibutuhkan kolom terpilih. */
export const getBarisEksporRepository = async (prisma: PrismaClient, f: FilterBiodata, kolom: Kolom[]): Promise<BarisLaporan[]> => {
   const butuh = new Set(kolom.flatMap((k) => k.butuh));
   const rows = await prisma.pendaftar.findMany({ where: await susunWhere(prisma, f), select: { ...selectUntuk(kolom), id: true }, orderBy: URUTAN });
   const ids = rows.map((r) => r.id);
   // `wali_pendaftar` tidak berelasi ke `pendaftar` di schema, jadi dicocokkan lewat id.
   const [wali, status] = await Promise.all([
      butuh.has("wali") ? prisma.wali_pendaftar.findMany({ where: { id_pendaftar: { in: ids } }, select: { id_pendaftar: true, ...selectWali } }) : [],
      butuh.has("status_berkas") ? getStatusVerifikasiPendaftarRepository(prisma, ids) : null,
   ]);
   const waliPer = new Map(wali.map((w) => [w.id_pendaftar, w]));
   // Select dinamis kehilangan tipe; `butuh` pada tiap kolom menjamin bagian yang dibaca memang diambil.
   return rows.map((r) => ({ ...r, wali: waliPer.get(r.id) ?? null, status_berkas: status?.get(r.id) ?? "BELUM_FINALISASI" }) as unknown as BarisLaporan);
};

import type { Prisma, PrismaClient } from "../../../../generated/prisma/client";

export type Lingkup = { id_periode: number; id_fakultas?: string; id_program_studi?: string };

const ID_LULUS = "1";

/** Sama dengan `SYARAT_PENDAFTAR` di modul PMB: aktif dan sudah membayar formulir. */
const SYARAT_PENDAFTAR = { aktif: "IYA", status_bayar_formulir: "IYA" } as const satisfies Prisma.pendaftarWhereInput;

const prodiWhere = ({ id_fakultas, id_program_studi }: Lingkup): Prisma.program_studiWhereInput => ({
   ...(id_fakultas && { id_fakultas }),
   ...(id_program_studi && { id: id_program_studi }),
});

/** Dua query terpisah: digabung dengan `OR`, PostgreSQL tidak memakai indeks `status_semester` (4 detik, terpisah 13 ms). */
export async function getFilterOptions(prisma: PrismaClient) {
   const select = { id_periode: true, nama: true, status: true } satisfies Prisma.periodeSelect;
   const [periodeKuliah, periodePenerimaan, fakultas] = await Promise.all([
      prisma.periode.findMany({ where: { status_semester: { some: {} } }, select }),
      prisma.periode.findMany({ where: { periode_pendaftaran: { some: {} } }, select }),
      prisma.fakultas.findMany({
         where: { program_studi: { some: {} } },
         select: {
            id: true,
            nama: true,
            program_studi: {
               select: { id: true, nama: true, tingkat_pend: { select: { jenjang: true } } },
               orderBy: { nama: "asc" },
            },
         },
         orderBy: { nama: "asc" },
      }),
   ]);
   const periode = new Map([...periodeKuliah, ...periodePenerimaan].map((item) => [Number(item.id_periode), item]));

   return { periode: [...periode.values()].sort((a, b) => Number(b.id_periode) - Number(a.id_periode)), fakultas };
}

export const getPeriode = (prisma: PrismaClient, id_periode: number) =>
   prisma.periode.findUnique({
      where: { id_periode },
      select: { id_periode: true, nama: true, status: true, tanggal_awal_kuliah: true, tanggal_akhir_kuliah: true },
   });

export async function getMahasiswa(prisma: PrismaClient, lingkup: Lingkup) {
   const where: Prisma.status_semesterWhereInput = {
      id_semester: lingkup.id_periode,
      riwayat_pendidikan: { program_studi: prodiWhere(lingkup) },
   };

   const [status, namaStatus, ips, keluar, namaKeluar] = await Promise.all([
      prisma.status_semester.groupBy({ by: ["id_status_mahasiswa"], where, _count: { _all: true } }),
      prisma.status_mahasiswa.findMany({ select: { id: true, nama: true } }),
      prisma.status_semester.aggregate({
         where: { ...where, id_status_mahasiswa: "A", ips: { gt: 0 } },
         _avg: { ips: true },
         _count: { _all: true },
      }),
      prisma.lulus_do.groupBy({
         by: ["id_jenis_keluar"],
         where: {
            id_periode_keluar: lingkup.id_periode,
            id_jenis_keluar: { not: ID_LULUS },
            riwayat_pendidikan: { program_studi: prodiWhere(lingkup) },
         },
         _count: { _all: true },
      }),
      prisma.jenis_keluar.findMany({ select: { id: true, nama: true } }),
   ]);
   return { status, namaStatus, ips, keluar, namaKeluar };
}

export async function getAkreditasi(prisma: PrismaClient, lingkup: Lingkup) {
   const [perguruanTinggi, prodi] = await Promise.all([
      prisma.perguruan_tinggi.findFirst({
         select: { tanggal_berakhir_akreditasi: true, akreditasi: { select: { nama: true } } },
      }),
      prisma.program_studi.findMany({
         where: { ...prodiWhere(lingkup), status: "AKTIF" },
         select: {
            nama: true,
            tingkat_pend: { select: { jenjang: true } },
            akreditasi_program_studi: {
               select: { tanggal_berakhir_akreditasi: true, akreditasi: { select: { nama: true } } },
            },
         },
         orderBy: { nama: "asc" },
      }),
   ]);
   return { perguruanTinggi, prodi };
}

const pilihanWhere = (lingkup: Lingkup): Prisma.pilihan_prodi_pendaftarWhereInput => ({ program_studi: prodiWhere(lingkup) });

/** Tanpa filter fakultas/prodi, pendaftar yang belum memilih prodi tetap dihitung. */
const pendaftarWhere = (lingkup: Lingkup): Prisma.pendaftarWhereInput => ({
   ...SYARAT_PENDAFTAR,
   ...((lingkup.id_fakultas || lingkup.id_program_studi) && { pilihan_prodi_pendaftar: { some: pilihanWhere(lingkup) } }),
});

/** Setiap tahap adalah bagian dari tahap sebelumnya, sehingga angkanya tidak pernah naik. */
export async function getPenerimaan(prisma: PrismaClient, lingkup: Lingkup) {
   const pendaftar: Prisma.pendaftarWhereInput = {
      ...pendaftarWhere(lingkup),
      periode_pendaftaran: { id_periode: lingkup.id_periode },
   };
   const diterima: Prisma.pendaftarWhereInput = {
      ...pendaftar,
      pilihan_prodi_pendaftar: { some: { ...pilihanWhere(lingkup), status_lulus: "DITERIMA" } },
   };

   const [jumlahPendaftar, jumlahDiterima, jumlahDaftarUlang, jumlahNim] = await Promise.all([
      prisma.pendaftar.count({ where: pendaftar }),
      prisma.pendaftar.count({ where: diterima }),
      prisma.pendaftar.count({ where: { ...diterima, daftar_ulang_pendaftar: { lunas_pada: { not: null } } } }),
      prisma.pendaftar.count({ where: { ...diterima, daftar_ulang_pendaftar: { lunas_pada: { not: null }, nim: { not: null } } } }),
   ]);
   return { pendaftar: jumlahPendaftar, diterima: jumlahDiterima, daftar_ulang: jumlahDaftarUlang, nim: jumlahNim };
}

/** Periode terakhir yang punya pendaftar, untuk mengarahkan pengguna saat periode terpilih tidak punya pendaftar. */
export const getPeriodePenerimaanTerakhir = (prisma: PrismaClient, lingkup: Lingkup) =>
   prisma.periode.findFirst({
      where: { periode_pendaftaran: { some: { pendaftar: { some: pendaftarWhere(lingkup) } } } },
      select: { id_periode: true, nama: true },
      orderBy: { id_periode: "desc" },
   });

export async function getPengajaran(prisma: PrismaClient, lingkup: Lingkup) {
   const kelas: Prisma.kelas_kuliahWhereInput = { id_periode: lingkup.id_periode, program_studi: prodiWhere(lingkup) };

   const [dosen, jumlahKelas] = await Promise.all([
      prisma.kelas_kuliah_dosen_pengajar.groupBy({
         by: ["nip_dosen_pengajar"],
         where: { kelas_kuliah: kelas, AND: [{ nip_dosen_pengajar: { not: null } }, { nip_dosen_pengajar: { not: "" } }] },
      }),
      prisma.kelas_kuliah.count({ where: kelas }),
   ]);
   return { dosen: dosen.length, kelas: jumlahKelas };
}

export const getLulusan = (prisma: PrismaClient, lingkup: Lingkup) =>
   prisma.lulus_do.findMany({
      where: {
         id_periode_keluar: lingkup.id_periode,
         id_jenis_keluar: ID_LULUS,
         riwayat_pendidikan: { program_studi: prodiWhere(lingkup) },
      },
      select: {
         ipk: true,
         riwayat_pendidikan: {
            select: {
               id_periode_masuk: true,
               program_studi: { select: { tingkat_pend: { select: { jenjang: true, masa_studi: true } } } },
            },
         },
      },
   });

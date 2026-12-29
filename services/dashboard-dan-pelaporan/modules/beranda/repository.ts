import { Prisma, type PrismaClient } from "../../../../generated/prisma/client";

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

   return {
      periode: [...periode.values()].sort((a, b) => Number(b.id_periode) - Number(a.id_periode)),
      fakultas,
   };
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

   const [status, namaStatus, ips, keluar, namaKeluar, tanpaStatus] = await Promise.all([
      prisma.status_semester.groupBy({ by: ["id_status_mahasiswa"], where, _count: { _all: true } }),
      prisma.status_mahasiswa.findMany({ select: { id: true, nama: true } }),
      prisma.status_semester.aggregate({
         where: { ...where, id_status_mahasiswa: "A" },
         _avg: { ips: true },
      }),
      prisma.lulus_do.groupBy({
         by: ["id_jenis_keluar"],
         where: {
            id_periode_keluar: lingkup.id_periode,
            riwayat_pendidikan: { program_studi: prodiWhere(lingkup) },
         },
         _count: { _all: true },
      }),
      prisma.jenis_keluar.findMany({ select: { id: true, nama: true } }),
      prisma.riwayat_pendidikan.count({
         where: {
            program_studi: prodiWhere(lingkup),
            id_periode_masuk: { lte: lingkup.id_periode },
            status_semester: { none: { id_semester: lingkup.id_periode } },
            OR: [{ lulus_do: { is: null } }, { lulus_do: { is: { id_periode_keluar: { gt: lingkup.id_periode } } } }],
         },
      }),
   ]);
   return { status, namaStatus, ips, keluar, namaKeluar, tanpaStatus };
}

/**
 * Jumlah mahasiswa per prodi untuk tiap status. `groupBy` tidak bisa memakai kolom relasi, jadi dikelompokkan dari
 * `riwayat_pendidikan`, satu query per status. Satu mahasiswa hanya punya satu status per semester.
 */
export async function getMahasiswaPerProdi(prisma: PrismaClient, lingkup: Lingkup) {
   const [status, prodi] = await Promise.all([
      prisma.status_mahasiswa.findMany({ select: { id: true } }),
      prisma.program_studi.findMany({
         where: prodiWhere(lingkup),
         select: { id: true, nama: true, tingkat_pend: { select: { jenjang: true, keterangan: true } } },
      }),
   ]);
   const jumlah = await Promise.all(
      status.map(async ({ id }) => ({
         id_status: id,
         prodi: await prisma.riwayat_pendidikan.groupBy({
            by: ["id_prodi"],
            where: {
               program_studi: prodiWhere(lingkup),
               status_semester: { some: { id_semester: lingkup.id_periode, id_status_mahasiswa: id } },
            },
            _count: { _all: true },
         }),
      })),
   );
   return { prodi, jumlah };
}

export async function getAkreditasi(prisma: PrismaClient, lingkup: Lingkup) {
   const [perguruanTinggi, prodi] = await Promise.all([
      prisma.perguruan_tinggi.findFirst({
         select: { tanggal_berakhir_akreditasi: true, akreditasi: { select: { nama: true } } },
      }),
      prisma.program_studi.findMany({
         where: { ...prodiWhere(lingkup), status: "AKTIF" },
         select: {
            id: true,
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

/**
 * Calon mahasiswa = peminat (belum membayar formulir) + pendaftar (aktif dan sudah membayar); akun nonaktif yang sudah
 * membayar tidak termasuk keduanya. Dengan filter fakultas/prodi, yang dihitung adalah akun yang memilihnya pada pilihan
 * ke berapa pun; tanpa filter, akun yang belum memilih prodi tetap dihitung.
 */
const calonWhere = (lingkup: Lingkup): Prisma.pendaftarWhereInput => ({
   OR: [{ status_bayar_formulir: "TIDAK" }, SYARAT_PENDAFTAR],
   ...((lingkup.id_fakultas || lingkup.id_program_studi) && { pilihan_prodi_pendaftar: { some: pilihanWhere(lingkup) } }),
});

/** Peminat dan pendaftar tidak tumpang tindih. Diterima bagian dari pendaftar, daftar ulang bagian dari diterima. */
export async function getPenerimaan(prisma: PrismaClient, lingkup: Lingkup) {
   const calon: Prisma.pendaftarWhereInput = {
      ...calonWhere(lingkup),
      periode_pendaftaran: { id_periode: lingkup.id_periode },
   };
   const pendaftar: Prisma.pendaftarWhereInput = { ...calon, ...SYARAT_PENDAFTAR };
   const diterima: Prisma.pendaftarWhereInput = {
      ...pendaftar,
      pilihan_prodi_pendaftar: { some: { ...pilihanWhere(lingkup), status_lulus: "DITERIMA" } },
   };

   const [jumlahPeminat, jumlahPendaftar, jumlahDiterima, jumlahDaftarUlang, jumlahNim] = await Promise.all([
      prisma.pendaftar.count({ where: { ...calon, status_bayar_formulir: "TIDAK" } }),
      prisma.pendaftar.count({ where: pendaftar }),
      prisma.pendaftar.count({ where: diterima }),
      prisma.pendaftar.count({ where: { ...diterima, daftar_ulang_pendaftar: { lunas_pada: { not: null } } } }),
      prisma.pendaftar.count({ where: { ...diterima, daftar_ulang_pendaftar: { lunas_pada: { not: null }, nim: { not: null } } } }),
   ]);
   return {
      peminat: jumlahPeminat,
      pendaftar: jumlahPendaftar,
      diterima: jumlahDiterima,
      daftar_ulang: jumlahDaftarUlang,
      nim: jumlahNim,
   };
}

/** Calon mahasiswa per prodi, sudah atau belum membayar, menurut pilihan pertama supaya satu orang hanya dihitung sekali. */
export async function getPeminatProdi(prisma: PrismaClient, lingkup: Lingkup) {
   const [pilihanPertama, prodi] = await Promise.all([
      prisma.pilihan_prodi_pendaftar.groupBy({
         by: ["id_program_studi"],
         where: {
            ...pilihanWhere(lingkup),
            pilihan_ke: 1,
            pendaftar: { ...calonWhere({ id_periode: lingkup.id_periode }), periode_pendaftaran: { id_periode: lingkup.id_periode } },
         },
         _count: { _all: true },
      }),
      prisma.program_studi.findMany({
         where: prodiWhere(lingkup),
         select: { id: true, nama: true, tingkat_pend: { select: { jenjang: true } } },
      }),
   ]);
   return { pilihanPertama, prodi };
}

/** Periode terakhir yang punya calon mahasiswa, untuk mengarahkan pengguna saat periode terpilih kosong. */
export const getPeriodePenerimaanTerakhir = (prisma: PrismaClient, lingkup: Lingkup) =>
   prisma.periode.findFirst({
      where: { periode_pendaftaran: { some: { pendaftar: { some: calonWhere(lingkup) } } } },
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

/** Lulusan pada tahun akademik periode terpilih dan tahun sebelumnya. Kode periode berbentuk tahun + semester (20261). */
export const getLulusan = (prisma: PrismaClient, lingkup: Lingkup) => {
   const awalTahun = Math.floor(lingkup.id_periode / 10) * 10;

   return prisma.lulus_do.findMany({
      where: {
         id_periode_keluar: { gte: awalTahun - 10, lt: awalTahun + 10 },
         id_jenis_keluar: ID_LULUS,
         riwayat_pendidikan: { program_studi: prodiWhere(lingkup) },
      },
      select: {
         ipk: true,
         id_periode_keluar: true,
         riwayat_pendidikan: {
            select: {
               id_periode_masuk: true,
               program_studi: { select: { tingkat_pend: { select: { jenjang: true, masa_studi: true } } } },
            },
         },
      },
   });
};

/** Sesi yang masuk realisasi pembelajaran; DIGANTI tidak dihitung. Prodi mengikuti kelasnya. */
export async function getPembelajaran(prisma: PrismaClient, lingkup: Lingkup) {
   const sesi = {
      id_periode: lingkup.id_periode,
      status_jadwal: { in: ["TERJADWAL", "DIMULAI", "SELESAI"] },
   } satisfies Prisma.kelas_kuliah_jadwalWhereInput;
   const kelasWhere: Prisma.kelas_kuliahWhereInput = { program_studi: prodiWhere(lingkup) };

   const [jumlah, kelas] = await Promise.all([
      prisma.kelas_kuliah_jadwal.groupBy({
         by: ["id_kelas_kuliah", "status_jadwal"],
         where: { ...sesi, kelas_kuliah: kelasWhere },
         _count: { _all: true },
      }),
      prisma.kelas_kuliah.findMany({
         where: { ...kelasWhere, kelas_kuliah_jadwal: { some: sesi } },
         select: { id: true, program_studi: { select: { id: true, nama: true, tingkat_pend: { select: { jenjang: true } } } } },
      }),
   ]);
   return { jumlah, kelas };
}

type BarisKehadiran = {
   /** Null pada baris total. */
   id: string | null;
   nama: string | null;
   jenjang: string | null;
   hadir: number;
   tercatat: number;
   pertemuan: number;
};

/**
 * Presensi peserta kelas pada sesi yang sudah berjalan, per prodi mahasiswa, ditambah satu baris total.
 * - Sesi: DIMULAI/SELESAI, atau masih TERJADWAL tetapi tanggalnya sudah tiba, karena status sesi belum diperbarui otomatis.
 * - Peserta: KRS dan rincian KRS untuk kelas sesi itu sama-sama DISETUJUI.
 * - Presensi yang status hadirnya belum diisi tidak dihitung.
 *
 * Memakai `$queryRaw` karena peserta dicocokkan lewat `krs_detail.id_kelas_kuliah = kelas_kuliah_jadwal.id_kelas_kuliah`.
 * Filter relasi Prisma tidak bisa membandingkan kolom dari dua relasi, dan `groupBy` tidak bisa memakai kolom relasi;
 * alternatifnya menarik seluruh baris presensi satu periode ke memori. Semua nilai dikirim sebagai parameter.
 * `MATERIALIZED` menjaga peserta kelas dihitung sekali; tanpa itu KRS dicari per baris presensi (sekitar 5 detik untuk 900 ribu baris).
 */
export const getKehadiran = (prisma: PrismaClient, { id_periode, id_fakultas, id_program_studi }: Lingkup, hariIni: string) =>
   prisma.$queryRaw<BarisKehadiran[]>`
      WITH presensi AS MATERIALIZED (
         SELECT j.id AS id_sesi, j.id_kelas_kuliah, pm.id_riwayat_pendidikan, sh.terhitung_hadir
         FROM kelas_kuliah_jadwal j
         JOIN jenis_pertemuan jp ON jp.id = j.id_jenis_pertemuan
         JOIN presensi_mahasiswa pm ON pm.id_kelas_kuliah_jadwal = j.id
         JOIN status_hadir sh ON sh.id = pm.id_status_hadir
         WHERE j.id_periode = ${id_periode}
            AND jp.masuk_persentase_presensi = 'IYA'
            AND (
               j.status_jadwal IN ('DIMULAI', 'SELESAI')
               OR (COALESCE(j.status_jadwal, 'TERJADWAL') = 'TERJADWAL' AND j.tanggal <= ${hariIni}::date)
            )
      ),
      peserta AS MATERIALIZED (
         SELECT kd.id_kelas_kuliah, k.id_riwayat_pendidikan, rp.id_prodi
         FROM krs k
         JOIN krs_detail kd ON kd.id_krs = k.id
         JOIN riwayat_pendidikan rp ON rp.id = k.id_riwayat_pendidikan
         JOIN program_studi ps ON ps.id = rp.id_prodi
         WHERE k.id_periode = ${id_periode}
            AND k.status = 'DISETUJUI'
            AND kd.status = 'DISETUJUI'
            AND kd.id_kelas_kuliah IN (SELECT id_kelas_kuliah FROM presensi)
            ${id_fakultas ? Prisma.sql`AND ps.id_fakultas = ${id_fakultas}::uuid` : Prisma.empty}
            ${id_program_studi ? Prisma.sql`AND ps.id = ${id_program_studi}::uuid` : Prisma.empty}
      ),
      per_sesi AS (
         SELECT
            presensi.id_sesi,
            peserta.id_prodi,
            COUNT(*) FILTER (WHERE presensi.terhitung_hadir = 'IYA') AS hadir,
            COUNT(*) AS tercatat
         FROM presensi
         JOIN peserta USING (id_kelas_kuliah, id_riwayat_pendidikan)
         GROUP BY presensi.id_sesi, peserta.id_prodi
      )
      SELECT
         ps.id::text AS id,
         ps.nama,
         tp.jenjang::text AS jenjang,
         COALESCE(SUM(s.hadir), 0)::int AS hadir,
         COALESCE(SUM(s.tercatat), 0)::int AS tercatat,
         COUNT(DISTINCT s.id_sesi)::int AS pertemuan
      FROM per_sesi s
      JOIN program_studi ps ON ps.id = s.id_prodi
      JOIN tingkat_pend tp ON tp.id = ps.id_jenjang_pend
      GROUP BY GROUPING SETS ((ps.id, ps.nama, tp.jenjang), ())
   `;

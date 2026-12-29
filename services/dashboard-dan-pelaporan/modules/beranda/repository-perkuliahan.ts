import { Prisma, type PrismaClient } from "../../../../generated/prisma/client";
import { prodiWhere, sesiAktifWhere, type Lingkup } from "./repository";

type BarisPresensi = { id_program_studi: string; sesi: number; hadir: number; tercatat: number };

/**
 * Presensi peserta kelas pada sesi dimulai/selesai, per prodi kelas. Peserta: KRS dan rincian KRS untuk kelas itu
 * sama-sama DISETUJUI. Presensi yang status hadirnya belum diisi tidak dihitung.
 *
 * Memakai `$queryRaw` dengan alasan yang sama seperti `getKehadiran`: peserta dicocokkan lewat kesamaan kelas pada
 * `krs_detail` dan `kelas_kuliah_jadwal`, dan filter relasi Prisma tidak bisa membandingkan kolom dari dua relasi.
 * Alternatifnya menarik seluruh baris presensi satu periode ke memori. Semua nilai dikirim sebagai parameter.
 */
export const getPresensiPerkuliahan = (prisma: PrismaClient, { id_periode, id_fakultas, id_program_studi }: Lingkup) =>
   prisma.$queryRaw<BarisPresensi[]>`
      WITH sesi AS MATERIALIZED (
         SELECT j.id, j.id_kelas_kuliah, kk.id_program_studi
         FROM kelas_kuliah_jadwal j
         JOIN kelas_kuliah kk ON kk.id = j.id_kelas_kuliah
         JOIN program_studi ps ON ps.id = kk.id_program_studi
         WHERE j.id_periode = ${id_periode}
            AND j.status_jadwal IN ('DIMULAI', 'SELESAI')
            ${id_fakultas ? Prisma.sql`AND ps.id_fakultas = ${id_fakultas}::uuid` : Prisma.empty}
            ${id_program_studi ? Prisma.sql`AND ps.id = ${id_program_studi}::uuid` : Prisma.empty}
      ),
      peserta AS MATERIALIZED (
         SELECT kd.id_kelas_kuliah, k.id_riwayat_pendidikan
         FROM krs k
         JOIN krs_detail kd ON kd.id_krs = k.id
         WHERE k.id_periode = ${id_periode}
            AND k.status = 'DISETUJUI'
            AND kd.status = 'DISETUJUI'
            AND kd.id_kelas_kuliah IN (SELECT id_kelas_kuliah FROM sesi)
      )
      SELECT
         sesi.id_program_studi::text AS id_program_studi,
         COUNT(DISTINCT sesi.id)::int AS sesi,
         (COUNT(*) FILTER (WHERE sh.terhitung_hadir = 'IYA'))::int AS hadir,
         COUNT(*)::int AS tercatat
      FROM sesi
      JOIN presensi_mahasiswa pm ON pm.id_kelas_kuliah_jadwal = sesi.id
      JOIN status_hadir sh ON sh.id = pm.id_status_hadir
      JOIN peserta ON peserta.id_kelas_kuliah = sesi.id_kelas_kuliah AND peserta.id_riwayat_pendidikan = pm.id_riwayat_pendidikan
      GROUP BY sesi.id_program_studi
   `;

export async function getDataPerkuliahan(prisma: PrismaClient, lingkup: Lingkup) {
   const aktif = sesiAktifWhere(lingkup);
   const program_studi = prodiWhere(lingkup);
   const where: Prisma.kelas_kuliah_jadwalWhereInput = { ...aktif, kelas_kuliah: { program_studi } };

   const [sesi, kelas, materi, presensi] = await Promise.all([
      prisma.kelas_kuliah_jadwal.groupBy({ by: ["id_kelas_kuliah", "tanggal", "status_jadwal"], where, _count: { _all: true } }),
      prisma.kelas_kuliah.findMany({
         where: { program_studi, kelas_kuliah_jadwal: { some: aktif } },
         select: { id: true, id_program_studi: true },
      }),
      prisma.kelas_kuliah_jadwal.groupBy({
         by: ["id_kelas_kuliah"],
         where: {
            ...where,
            OR: [
               { AND: [{ rencana_materi: { not: null } }, { rencana_materi: { not: "" } }] },
               { AND: [{ realisasi_materi: { not: null } }, { realisasi_materi: { not: "" } }] },
            ],
         },
         _count: { _all: true },
      }),
      getPresensiPerkuliahan(prisma, lingkup),
   ]);
   return { sesi, kelas, materi, presensi };
}

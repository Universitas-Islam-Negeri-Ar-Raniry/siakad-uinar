import { Prisma, PrismaClient } from "../../../../../../generated/prisma/client";
import { DateHelper } from "../../../../common/date";

/**
 * Raw SQL: groupBy Prisma tidak bisa mengelompokkan kolom relasi (fakultas dan jenjang prodi), menghitung bersyarat
 * (FILTER), atau merata-ratakan ekspresi lama studi. Alternatifnya memuat seluruh riwayat pendidikan ke memori.
 * Query ini tidak menerima masukan apa pun.
 */
const STATISTIK_KTW_AGGREGATION_SQL = Prisma.sql`
   WITH mahasiswa AS (
    SELECT
        rp.id,
        rp.angkatan,
        rp.id_periode_masuk,
        ps.id AS id_program_studi,
        ps.id_fakultas,
        ps.id_jenjang_pend,
        tp.masa_studi,
        ld.id_jenis_keluar,
        ld.id_periode_keluar,
        (
            (
                SUBSTRING(ld.id_periode_keluar::text,1,4)::int * 2
                + SUBSTRING(ld.id_periode_keluar::text,5,1)::int
            )
            -
            (
                SUBSTRING(rp.id_periode_masuk::text,1,4)::int * 2
                + SUBSTRING(rp.id_periode_masuk::text,5,1)::int
            )
            + 1
        ) AS lama_studi
    FROM riwayat_pendidikan rp
    JOIN program_studi ps
        ON ps.id = rp.id_prodi
    JOIN tingkat_pend tp
        ON tp.id = ps.id_jenjang_pend
    LEFT JOIN lulus_do ld
        ON ld.id_riwayat_pendidikan = rp.id
   )
   SELECT
      m.angkatan,
      m.id_jenjang_pend,
      m.id_fakultas,
      m.id_program_studi,
      COUNT(*) AS total_mahasiswa,
      COUNT(*) FILTER (
         WHERE m.id_jenis_keluar = '1'
      ) AS total_lulus,
      COUNT(*) FILTER (
         WHERE m.id_jenis_keluar = '1'
            AND m.lama_studi <= m.masa_studi
      ) AS lulus_tepat_waktu,
      COUNT(*) FILTER (
         WHERE m.id_jenis_keluar = '1'
            AND m.lama_studi > m.masa_studi
      ) AS lulus_terlambat,
      COUNT(*) FILTER (
         WHERE EXISTS (
               SELECT 1
               FROM status_semester ss
               WHERE ss.id_riwayat_pendidikan = m.id
               AND ss.id_status_mahasiswa = 'C'
         )
      ) AS cuti,
      COUNT(*) FILTER (
         WHERE EXISTS (
               SELECT 1
               FROM status_semester ss
               WHERE ss.id_riwayat_pendidikan = m.id
               AND ss.id_status_mahasiswa = 'N'
         )
      ) AS non_aktif,
      ROUND(AVG(m.lama_studi) FILTER (WHERE m.id_jenis_keluar = '1'), 2) AS rata_rata_masa_studi
   FROM mahasiswa m
   GROUP BY
      m.angkatan,
      m.id_jenjang_pend,
      m.id_fakultas,
      m.id_program_studi
   ORDER BY
      m.angkatan DESC,
      m.id_fakultas,
      m.id_program_studi
`;

interface StatistikKtwRow {
   angkatan: number;
   id_jenjang_pend: string;
   id_fakultas: string;
   id_program_studi: string;
   total_mahasiswa: number;
   total_lulus: number;
   lulus_tepat_waktu: number;
   lulus_terlambat: number;
   rata_rata_masa_studi: number;
   cuti: number;
   non_aktif: number;
}

export const syncStatistikKtwRepository = async (prisma: PrismaClient, username?: string) => {
   const rows = await prisma.$queryRaw<StatistikKtwRow[]>(STATISTIK_KTW_AGGREGATION_SQL);

   const now = DateHelper.now();

   await prisma.$transaction(
      rows.map((row) =>
         prisma.statistik_ktw.upsert({
            where: {
               angkatan_id_tingkat_pend_id_fakultas_id_program_studi: {
                  angkatan: row.angkatan,
                  id_tingkat_pend: row.id_jenjang_pend,
                  id_fakultas: row.id_fakultas,
                  id_program_studi: row.id_program_studi,
               },
            },
            create: {
               angkatan: Number(row.angkatan),
               id_tingkat_pend: row.id_jenjang_pend,
               id_fakultas: row.id_fakultas,
               id_program_studi: row.id_program_studi,
               total_mahasiswa: Number(row.total_mahasiswa),
               total_lulus: Number(row.total_lulus),
               lulus_tepat_waktu: Number(row.lulus_tepat_waktu),
               lulus_terlambat: Number(row.lulus_terlambat),
               rata_rata_masa_studi: Number(row.rata_rata_masa_studi),
               create_at: now,
               user_modified: username,
               cuti: Number(row.cuti),
               non_aktif: Number(row.non_aktif),
            },
            update: {
               total_mahasiswa: Number(row.total_mahasiswa),
               total_lulus: Number(row.total_lulus),
               lulus_tepat_waktu: Number(row.lulus_tepat_waktu),
               lulus_terlambat: Number(row.lulus_terlambat),
               rata_rata_masa_studi: Number(row.rata_rata_masa_studi),
               update_at: now,
               user_modified: username,
               cuti: Number(row.cuti),
               non_aktif: Number(row.non_aktif),
            },
         }),
      ),
   );
};

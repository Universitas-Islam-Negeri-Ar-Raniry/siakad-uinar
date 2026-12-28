import { Prisma, PrismaClient } from "../../../../../generated/prisma/client";
import { persen, potongTop } from "../bantu";
import type { Lingkup } from "../lingkup";
import { scopeSql } from "../lingkup";

/** Asal sekolah dari `pendidikan_pendaftar` (satu baris per pendaftar). Raw SQL: lihat catatan di `statistik-sql.ts`. */
export const getSekolah = async (prisma: PrismaClient, lingkup: Lingkup) => {
   const scope = scopeSql(lingkup);

   const [[angka], jenis, top, jurusan] = await Promise.all([
      prisma.$queryRaw<{ jumlah_sekolah: number; total: number; lulus_tahun_ini: number; rata_nilai: number | null }[]>(
         Prisma.sql`SELECT COUNT(DISTINCT pd.id_sekolah)::int AS jumlah_sekolah,
            COUNT(*)::int AS total,
            COUNT(*) FILTER (WHERE pd.tahun_lulus = (
               SELECT EXTRACT(year FROM MIN(pp.tanggal_mulai))
               FROM periode_pendaftaran pp WHERE pp.id = ANY(${lingkup.id_periode_pendaftaran}::uuid[])
            ))::int AS lulus_tahun_ini,
            ROUND(AVG(REPLACE(TRIM(pd.nilai_un), ',', '.')::numeric) FILTER (WHERE TRIM(pd.nilai_un) ~ '^[0-9]+([.,][0-9]+)?$'), 1)::float8 AS rata_nilai
         FROM pendaftar p
         JOIN pendidikan_pendaftar pd ON pd.id_pendaftar = p.id
         WHERE ${scope}`,
      ),
      prisma.$queryRaw<
         { label: string; jumlah: number }[]
      >(Prisma.sql`SELECT COALESCE(js.nama, 'Tidak diketahui') AS label, COUNT(*)::int AS jumlah
         FROM pendaftar p
         JOIN pendidikan_pendaftar pd ON pd.id_pendaftar = p.id
         LEFT JOIN sekolah s ON s.id = pd.id_sekolah
         LEFT JOIN jenis_sekolah js ON js.id = s.id_jenis_sekolah
         WHERE ${scope}
         GROUP BY COALESCE(js.nama, 'Tidak diketahui') ORDER BY jumlah DESC, label`),
      prisma.$queryRaw<{ nama: string; kab_kota: string | null; pendaftar: number; diterima: number }[]>(
         Prisma.sql`SELECT s.nama, kab.nama AS kab_kota, COUNT(*)::int AS pendaftar,
            COUNT(*) FILTER (WHERE EXISTS (
               SELECT 1 FROM pilihan_prodi_pendaftar pl WHERE pl.id_pendaftar = p.id AND pl.status_lulus = 'DITERIMA'
            ))::int AS diterima
         FROM pendaftar p
         JOIN pendidikan_pendaftar pd ON pd.id_pendaftar = p.id
         JOIN sekolah s ON s.id = pd.id_sekolah
         LEFT JOIN wilayah kec ON kec.id = s.id_kecamatan
         LEFT JOIN wilayah kab ON kab.id = kec.id_induk_wilayah
         WHERE ${scope}
         GROUP BY s.id, s.nama, kab.id, kab.nama
         ORDER BY pendaftar DESC, s.nama LIMIT 10`,
      ),
      prisma.$queryRaw<{ label: string; jumlah: number }[]>(Prisma.sql`SELECT TRIM(pd.nama_jurusan) AS label, COUNT(*)::int AS jumlah
         FROM pendaftar p
         JOIN pendidikan_pendaftar pd ON pd.id_pendaftar = p.id
         WHERE ${scope} AND TRIM(COALESCE(pd.nama_jurusan, '')) <> ''
         GROUP BY TRIM(pd.nama_jurusan)`),
   ]);

   return {
      jumlah_sekolah: angka.jumlah_sekolah,
      jenis_sekolah: jenis,
      lulus_tahun_ini: persen(angka.lulus_tahun_ini, angka.total),
      rata_nilai: angka.rata_nilai,
      top_sekolah: top,
      jurusan: potongTop(jurusan, 6),
   };
};

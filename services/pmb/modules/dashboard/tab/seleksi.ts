import { Prisma, PrismaClient } from "../../../../../generated/prisma/client";
import { bucket } from "../bantu";
import type { Lingkup } from "../lingkup";
import { scopeSql } from "../lingkup";

export const BATAS_NILAI = [50, 60, 70, 80, 90];
export const LABEL_NILAI = ["<50", "50–60", "60–70", "70–80", "80–90", "≥90"];

/** Seleksi: peserta terjadwal/hadir/dinilai/diterima (per pendaftar), ringkasan nilai per jenis seleksi, dan sebaran nilai akhir. Raw SQL: lihat catatan di `statistik-sql.ts`. */
export const getSeleksi = async (prisma: PrismaClient, lingkup: Lingkup) => {
   const scope = scopeSql(lingkup);

   const [[angka], perJenis, nilaiAkhir] = await Promise.all([
      prisma.$queryRaw<{ terjadwal: number; hadir: number; sudah_dinilai: number; diterima: number }[]>(
         Prisma.sql`SELECT
            COUNT(*) FILTER (WHERE EXISTS (SELECT 1 FROM peserta_ruang_seleksi pr WHERE pr.id_pendaftar = p.id))::int AS terjadwal,
            COUNT(*) FILTER (WHERE EXISTS (
               SELECT 1 FROM nilai_seleksi_pendaftar n WHERE n.id_pendaftar = p.id AND n.hadir = 'IYA'
            ))::int AS hadir,
            COUNT(*) FILTER (WHERE EXISTS (
               SELECT 1 FROM nilai_seleksi_pendaftar n WHERE n.id_pendaftar = p.id AND n.nilai IS NOT NULL
            ))::int AS sudah_dinilai,
            COUNT(*) FILTER (WHERE EXISTS (
               SELECT 1 FROM pilihan_prodi_pendaftar pl WHERE pl.id_pendaftar = p.id AND pl.status_lulus = 'DITERIMA'
            ))::int AS diterima
         FROM pendaftar p
         WHERE ${scope}`,
      ),
      prisma.$queryRaw<{ jenis: string; hadir: number; rata: number | null; min: number | null; maks: number | null }[]>(
         Prisma.sql`SELECT js.nama AS jenis,
            COUNT(DISTINCT n.id_pendaftar) FILTER (WHERE n.hadir = 'IYA')::int AS hadir,
            ROUND(AVG(n.nilai), 2)::float8 AS rata,
            ROUND(MIN(n.nilai), 2)::float8 AS min,
            ROUND(MAX(n.nilai), 2)::float8 AS maks
         FROM pendaftar p
         JOIN nilai_seleksi_pendaftar n ON n.id_pendaftar = p.id
         JOIN jadwal_seleksi_pendaftaran j ON j.id = n.id_jadwal_seleksi_pendaftaran
         JOIN seleksi_pendaftaran sp ON sp.id = j.id_seleksi_pendaftaran
         JOIN jenis_seleksi js ON js.id = sp.id_jenis_seleksi
         WHERE ${scope}
         GROUP BY js.id, js.nama
         ORDER BY MIN(sp.urutan), js.nama`,
      ),
      // Nilai akhir: pilihan DITERIMA bila ada, selain itu pilihan ke-1; satu nilai per pendaftar.
      prisma.$queryRaw<{ nilai: number }[]>(
         Prisma.sql`SELECT nilai FROM (
            SELECT DISTINCT ON (p.id) pl.nilai::float8 AS nilai
            FROM pendaftar p
            JOIN pilihan_prodi_pendaftar pl ON pl.id_pendaftar = p.id
            WHERE ${scope} AND (pl.status_lulus = 'DITERIMA' OR pl.pilihan_ke = 1)
            ORDER BY p.id, COALESCE(pl.status_lulus = 'DITERIMA', false) DESC, pl.pilihan_ke
         ) x WHERE nilai IS NOT NULL`,
      ),
   ]);

   return {
      ...angka,
      per_jenis: perJenis,
      sebaran_nilai: bucket(
         nilaiAkhir.map((row) => row.nilai),
         BATAS_NILAI,
         LABEL_NILAI,
      ),
   };
};

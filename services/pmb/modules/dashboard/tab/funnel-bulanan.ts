import { Prisma, PrismaClient } from "../../../../../generated/prisma/client";
import { persen } from "../bantu";
import type { Lingkup } from "../lingkup";
import { pendaftarFunnelSql } from "./funnel-sql";

/** Raw SQL: lihat catatan di `statistik-sql.ts`. */
export const getFunnelBulanan = async (prisma: PrismaClient, lingkup: Lingkup) => {
   const rows = await prisma.$queryRaw<
      { bulan: string; pendaftar: number; finalisasi: number; terverifikasi: number; diterima: number; lunas: number }[]
   >(Prisma.sql`SELECT f.bulan, COUNT(*)::int AS pendaftar,
         COUNT(*) FILTER (WHERE f.finalisasi)::int AS finalisasi,
         COUNT(*) FILTER (WHERE f.terverifikasi)::int AS terverifikasi,
         COUNT(*) FILTER (WHERE f.diterima)::int AS diterima,
         COUNT(*) FILTER (WHERE f.lunas)::int AS lunas
      FROM (${pendaftarFunnelSql(lingkup)}) f
      GROUP BY f.bulan
      ORDER BY f.bulan`);

   return {
      bulan: rows.map((row) => ({
         bulan: row.bulan,
         pendaftar: row.pendaftar,
         finalisasi: persen(row.finalisasi, row.pendaftar),
         terverifikasi: persen(row.terverifikasi, row.pendaftar),
         diterima: persen(row.diterima, row.pendaftar),
         lunas: persen(row.lunas, row.pendaftar),
      })),
   };
};

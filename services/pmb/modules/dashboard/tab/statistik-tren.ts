import { Prisma, PrismaClient } from "../../../../../generated/prisma/client";
import { isiEmber, type Frekuensi, type Perhitungan } from "../bantu";
import type { Lingkup } from "../lingkup";
import { pendaftarProsesSql } from "./statistik-sql";

/** Whitelist frekuensi → ekspresi ember; setara `kunciEmber` (minggu Postgres = ISO Senin). Satu-satunya sumber `Prisma.raw`. */
const EMBER_SQL: Record<Frekuensi, string> = {
   harian: `to_char(f.tanggal_daftar::date, 'YYYY-MM-DD')`,
   mingguan: `to_char(date_trunc('week', f.tanggal_daftar::date), 'YYYY-MM-DD')`,
   bulanan: `to_char(f.tanggal_daftar::date, 'YYYY-MM')`,
};

const SERI = ["daftar", "aktif", "finalisasi", "lulus", "daftar_ulang"] as const;

type BarisEmber = { ember: string } & Record<(typeof SERI)[number], number>;

/** Tren peminat per ember waktu (daftar = semua peminat, aktif = pendaftar) dari MIN s.d. MAX tanggal daftar. Raw SQL: lihat catatan di `statistik-sql.ts`. */
export const getStatistikTren = async (prisma: PrismaClient, lingkup: Lingkup, query: Record<string, unknown>) => {
   const frekuensi: Frekuensi = query.frekuensi === "harian" || query.frekuensi === "mingguan" ? query.frekuensi : "bulanan";
   const perhitungan: Perhitungan = query.perhitungan === "kumulatif" ? "kumulatif" : "jumlah";
   const sumber = pendaftarProsesSql(lingkup);

   const [[rentang], rows] = await Promise.all([
      prisma.$queryRaw<{ dari: string | null; sampai: string | null }[]>(
         Prisma.sql`SELECT MIN(f.tanggal_daftar) AS dari, MAX(f.tanggal_daftar) AS sampai FROM (${sumber}) f`,
      ),
      prisma.$queryRaw<BarisEmber[]>(
         Prisma.sql`SELECT ${Prisma.raw(EMBER_SQL[frekuensi])} AS ember,
            COUNT(*)::int AS daftar,
            COUNT(*) FILTER (WHERE f.pendaftar)::int AS aktif,
            COUNT(*) FILTER (WHERE f.finalisasi)::int AS finalisasi,
            COUNT(*) FILTER (WHERE f.lulus)::int AS lulus,
            COUNT(*) FILTER (WHERE f.daftar_ulang)::int AS daftar_ulang
         FROM (${sumber}) f
         WHERE f.tanggal_daftar IS NOT NULL
         GROUP BY 1`,
      ),
   ]);

   const titik = rentang.dari && rentang.sampai ? isiEmber(rows, SERI, rentang.dari, rentang.sampai, frekuensi, perhitungan) : [];
   return { lingkup: { id_periode: lingkup.id_periode, label: lingkup.label }, frekuensi, perhitungan, titik };
};

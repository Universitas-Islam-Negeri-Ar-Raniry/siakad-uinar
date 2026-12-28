import { Prisma, PrismaClient } from "../../../../../generated/prisma/client";
import { bucket, persen, potongTop } from "../bantu";
import type { Lingkup } from "../lingkup";
import { scopeSql, scopeWhere } from "../lingkup";

const KODE_PT_ALUMNI = ["201011", "202015"];
export const BATAS_IPK = [3, 3.25, 3.5, 3.75];
export const LABEL_IPK = ["<3,00", "3,00–3,24", "3,25–3,49", "3,50–3,74", "≥3,75"];

/** Pendaftar lulusan perguruan tinggi (pendidikan_pendaftar.id_all_pt terisi). Raw SQL: lihat catatan di `statistik-sql.ts`. */
export const getPerguruanTinggi = async (prisma: PrismaClient, lingkup: Lingkup) => {
   const scope = scopeSql(lingkup);

   const [[angka], top, ipk] = await Promise.all([
      prisma.$queryRaw<{ total: number; jumlah_pt: number; rata_ipk: number | null; alumni: number }[]>(
         Prisma.sql`SELECT COUNT(*)::int AS total,
            COUNT(DISTINCT pd.id_all_pt)::int AS jumlah_pt,
            ROUND(AVG(pd.ipk)::numeric, 2)::float8 AS rata_ipk,
            COUNT(*) FILTER (WHERE pt.kode = ANY(${KODE_PT_ALUMNI}::text[]))::int AS alumni
         FROM pendaftar p
         JOIN pendidikan_pendaftar pd ON pd.id_pendaftar = p.id
         JOIN all_pt pt ON pt.id = pd.id_all_pt
         WHERE ${scope}`,
      ),
      prisma.$queryRaw<
         { label: string; jumlah: number }[]
      >(Prisma.sql`SELECT COALESCE(NULLIF(TRIM(pt.nama_singkat), ''), pt.nama, '-') AS label, COUNT(*)::int AS jumlah
         FROM pendaftar p
         JOIN pendidikan_pendaftar pd ON pd.id_pendaftar = p.id
         JOIN all_pt pt ON pt.id = pd.id_all_pt
         WHERE ${scope}
         GROUP BY pt.id, pt.nama_singkat, pt.nama`),
      prisma.pendidikan_pendaftar.findMany({
         where: { id_all_pt: { not: null }, ipk: { not: null }, pendaftar: scopeWhere(lingkup) },
         select: { ipk: true },
      }),
   ]);

   return {
      total: angka.total,
      jumlah_pt: angka.jumlah_pt,
      rata_ipk: angka.rata_ipk,
      persen_alumni: persen(angka.alumni, angka.total),
      top_pt: potongTop(top, 6),
      sebaran_ipk: bucket(
         ipk.map((row) => Number(row.ipk)),
         BATAS_IPK,
         LABEL_IPK,
      ),
   };
};

import { Prisma, PrismaClient } from "../../../../../generated/prisma/client";
import { potongTop, type Item } from "../bantu";
import type { Lingkup } from "../lingkup";
import { scopeSql } from "../lingkup";

/** Whitelist jenis → nama tabel; satu-satunya sumber identifier untuk `Prisma.raw`. */
const TABEL = {
   ayah: "ayah_pendaftar",
   ibu: "ibu_pendaftar",
   wali: "wali_pendaftar",
} as const;

type JenisOrangTua = keyof typeof TABEL;

/** Pendidikan, pekerjaan, dan penghasilan ayah/ibu/wali (satu baris per pendaftar). Raw SQL: lihat catatan di `statistik-sql.ts`. */
export const getOrangTua = async (prisma: PrismaClient, lingkup: Lingkup, query: Record<string, unknown>) => {
   const jenis: JenisOrangTua = query.jenis === "ibu" || query.jenis === "wali" ? query.jenis : "ayah";
   const tabel = Prisma.raw(TABEL[jenis]);
   const scope = scopeSql(lingkup);

   const [[angka], pendidikan, pekerjaan, penghasilan] = await Promise.all([
      prisma.$queryRaw<{ terisi: number }[]>(
         Prisma.sql`SELECT COUNT(*)::int AS terisi FROM pendaftar p JOIN ${tabel} o ON o.id_pendaftar = p.id WHERE ${scope}`,
      ),
      prisma.$queryRaw<Item[]>(
         Prisma.sql`SELECT COALESCE(r.nama, 'Tidak diisi') AS label, COUNT(*)::int AS jumlah
         FROM pendaftar p
         JOIN ${tabel} o ON o.id_pendaftar = p.id
         LEFT JOIN jenjang_pend r ON r.id = o.id_pendidikan
         WHERE ${scope}
         GROUP BY r.id, r.nama ORDER BY r.id NULLS LAST`,
      ),
      prisma.$queryRaw<Item[]>(
         Prisma.sql`SELECT COALESCE(NULLIF(TRIM(r.nama), ''), 'Tidak diisi') AS label, COUNT(*)::int AS jumlah
         FROM pendaftar p
         JOIN ${tabel} o ON o.id_pendaftar = p.id
         LEFT JOIN pekerjaan r ON r.id = o.id_pekerjaan
         WHERE ${scope}
         GROUP BY COALESCE(NULLIF(TRIM(r.nama), ''), 'Tidak diisi')`,
      ),
      prisma.$queryRaw<Item[]>(
         Prisma.sql`SELECT COALESCE(r.nama, 'Tidak diisi') AS label, COUNT(*)::int AS jumlah
         FROM pendaftar p
         JOIN ${tabel} o ON o.id_pendaftar = p.id
         LEFT JOIN penghasilan r ON r.id = o.id_penghasilan
         WHERE ${scope}
         GROUP BY r.id, r.nama ORDER BY r.id NULLS LAST`,
      ),
   ]);

   return { jenis, terisi: angka.terisi, pendidikan, pekerjaan: potongTop(pekerjaan, 5), penghasilan };
};

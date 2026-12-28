import { Prisma, PrismaClient } from "../../../../../generated/prisma/client";
import type { Item } from "../bantu";
import type { Lingkup } from "../lingkup";
import { scopeSql } from "../lingkup";

type ItemWilayah = Item & { id: string };

/** Sebaran asal: pendaftar.id_wilayah = kecamatan → kabupaten/kota → provinsi. Raw SQL: lihat catatan di `statistik-sql.ts`. */
export const getWilayah = async (prisma: PrismaClient, lingkup: Lingkup, query: Record<string, unknown>) => {
   const scope = scopeSql(lingkup);

   const provinsiSemua = await prisma.$queryRaw<{ id: string; label: string; jumlah: number }[]>(
      Prisma.sql`SELECT prov.id, COALESCE(prov.nama, '-') AS label, COUNT(*)::int AS jumlah
         FROM pendaftar p
         JOIN wilayah kec ON kec.id = p.id_wilayah
         JOIN wilayah kab ON kab.id = kec.id_induk_wilayah
         JOIN wilayah prov ON prov.id = kab.id_induk_wilayah
         WHERE ${scope}
         GROUP BY prov.id, prov.nama ORDER BY jumlah DESC, prov.nama`,
   );

   // SQL sudah urut turun: 8 teratas, sisanya satu baris "Lainnya" tanpa id.
   const sisa = provinsiSemua.slice(8).reduce((total, row) => total + row.jumlah, 0);
   const provinsi: ItemWilayah[] = [
      ...provinsiSemua.slice(0, 8).map(({ id, label, jumlah }) => ({ id, label, jumlah })),
      ...(sisa > 0 ? [{ id: "", label: "Lainnya", jumlah: sisa }] : []),
   ];

   const idPilihan = typeof query.id_provinsi === "string" && query.id_provinsi ? query.id_provinsi : (provinsiSemua[0]?.id ?? null);
   const terpilih = idPilihan ? provinsiSemua.find((row) => row.id === idPilihan) : undefined;

   if (!idPilihan) return { provinsi, kabupaten: null };

   const kabupaten = await prisma.$queryRaw<{ id: string; label: string; jumlah: number }[]>(
      Prisma.sql`SELECT kab.id, COALESCE(kab.nama, '-') AS label, COUNT(*)::int AS jumlah
         FROM pendaftar p
         JOIN wilayah kec ON kec.id = p.id_wilayah
         JOIN wilayah kab ON kab.id = kec.id_induk_wilayah
         WHERE ${scope} AND kab.id_induk_wilayah = ${idPilihan}
         GROUP BY kab.id, kab.nama ORDER BY jumlah DESC, kab.nama`,
   );

   if (!kabupaten.length) return { provinsi, kabupaten: null };

   let namaProvinsi = terpilih?.label;
   if (!namaProvinsi) {
      const row = await prisma.wilayah.findUnique({ where: { id: idPilihan }, select: { nama: true } });
      namaProvinsi = row?.nama ?? "-";
   }

   return { provinsi, kabupaten: { provinsi: namaProvinsi, items: kabupaten } };
};

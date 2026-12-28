import { Prisma, PrismaClient } from "../../../../../../generated/prisma/client";

/** Kabupaten/kota disimpan pada tabel `wilayah` dengan `id_level_wilayah = 2`; induknya provinsi. */
const LEVEL_KAB_KOTA = 2;

const selectFields = {
   id: true,
   nama: true,
   id_induk_wilayah: true,
   wilayah: {
      select: { id: true, nama: true },
   },
} as const;

/** Pencarian berdasarkan kode/nama kabupaten-kota atau nama provinsi induk (tidak peka huruf besar/kecil). */
const buildWhere = (search?: string): Prisma.wilayahWhereInput => ({
   id_level_wilayah: LEVEL_KAB_KOTA,
   ...(search
      ? {
           OR: [
              { id: { contains: search, mode: "insensitive" } },
              { nama: { contains: search, mode: "insensitive" } },
              { wilayah: { nama: { contains: search, mode: "insensitive" } } },
           ],
        }
      : {}),
});

export const getAllRepository = async (
   prisma: PrismaClient,
   filter: {
      take: number;
      skip: number;
      search?: string;
   },
) => {
   const where = buildWhere(filter.search);

   const queries = {
      data: prisma.wilayah.findMany({
         take: filter.take,
         skip: filter.skip,
         where,
         select: selectFields,
         orderBy: { nama: "asc" },
      }),
      total: prisma.wilayah.count({ where }),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

/** `updateMany` dipakai agar filter level ikut berlaku; mengembalikan jumlah baris yang diubah. */
export const updateRepository = async (prisma: PrismaClient, id_kab_kota: string, payload: { nama: string }) => {
   const { count } = await prisma.wilayah.updateMany({
      where: { id: id_kab_kota, id_level_wilayah: LEVEL_KAB_KOTA },
      data: payload,
   });

   return count;
};

export const getDetailRepository = async (prisma: PrismaClient, id_kab_kota: string) => {
   return await prisma.wilayah.findFirst({
      where: { id: id_kab_kota, id_level_wilayah: LEVEL_KAB_KOTA },
      select: selectFields,
   });
};

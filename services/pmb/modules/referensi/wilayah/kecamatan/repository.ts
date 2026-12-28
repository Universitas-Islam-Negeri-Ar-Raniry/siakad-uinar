import { Prisma, PrismaClient } from "../../../../../../generated/prisma/client";

/** Kecamatan disimpan pada tabel `wilayah` dengan `id_level_wilayah = 3`; induknya kabupaten/kota, lalu provinsi. */
const LEVEL_KECAMATAN = 3;

const selectFields = {
   id: true,
   nama: true,
   id_induk_wilayah: true,
   wilayah: {
      select: {
         id: true,
         nama: true,
         wilayah: {
            select: { id: true, nama: true },
         },
      },
   },
} as const;

/** Pencarian berdasarkan kode/nama kecamatan, nama kabupaten-kota, atau nama provinsi (tidak peka huruf besar/kecil). */
const buildWhere = (search?: string): Prisma.wilayahWhereInput => ({
   id_level_wilayah: LEVEL_KECAMATAN,
   ...(search
      ? {
           OR: [
              { id: { contains: search, mode: "insensitive" } },
              { nama: { contains: search, mode: "insensitive" } },
              { wilayah: { nama: { contains: search, mode: "insensitive" } } },
              { wilayah: { wilayah: { nama: { contains: search, mode: "insensitive" } } } },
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
export const updateRepository = async (prisma: PrismaClient, id_kecamatan: string, payload: { nama: string }) => {
   const { count } = await prisma.wilayah.updateMany({
      where: { id: id_kecamatan, id_level_wilayah: LEVEL_KECAMATAN },
      data: payload,
   });

   return count;
};

export const getDetailRepository = async (prisma: PrismaClient, id_kecamatan: string) => {
   return await prisma.wilayah.findFirst({
      where: { id: id_kecamatan, id_level_wilayah: LEVEL_KECAMATAN },
      select: selectFields,
   });
};

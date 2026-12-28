import { Prisma, PrismaClient } from "../../../../../../generated/prisma/client";

const selectFields = {
   id: true,
   nama: true,
} as const;

/** Pencarian berdasarkan nama penghasilan (tidak peka huruf besar/kecil). */
const buildWhere = (search?: string): Prisma.penghasilanWhereInput => {
   if (!search) return {};

   return { nama: { contains: search, mode: "insensitive" } };
};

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
      data: prisma.penghasilan.findMany({
         take: filter.take,
         skip: filter.skip,
         where,
         select: selectFields,
         orderBy: { id: "asc" },
      }),
      total: prisma.penghasilan.count({ where }),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

/** Mengembalikan jumlah baris yang diubah (0 jika id tidak ditemukan). */
export const updateRepository = async (prisma: PrismaClient, id_penghasilan: number, payload: { nama: string }) => {
   const { count } = await prisma.penghasilan.updateMany({
      where: { id: id_penghasilan },
      data: payload,
   });

   return count;
};

import { Prisma, PrismaClient } from "../../../../../../generated/prisma/client";

const selectFields = {
   id: true,
   nama: true,
} as const;

/** Pencarian berdasarkan nama pekerjaan (tidak peka huruf besar/kecil). */
const buildWhere = (search?: string): Prisma.pekerjaanWhereInput => {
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
      data: prisma.pekerjaan.findMany({
         take: filter.take,
         skip: filter.skip,
         where,
         select: selectFields,
         orderBy: { id: "asc" },
      }),
      total: prisma.pekerjaan.count({ where }),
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
export const updateRepository = async (prisma: PrismaClient, id_pekerjaan: number, payload: { nama: string }) => {
   const { count } = await prisma.pekerjaan.updateMany({
      where: { id: id_pekerjaan },
      data: payload,
   });

   return count;
};

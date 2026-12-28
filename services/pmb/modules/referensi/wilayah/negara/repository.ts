import { Prisma, PrismaClient } from "../../../../../../generated/prisma/client";
import { NegaraPayload } from "../../../../../types/negara";

const selectFields = {
   id: true,
   nama: true,
} as const;

/** Pencarian berdasarkan kode atau nama negara (tidak peka huruf besar/kecil). */
const buildWhere = (search?: string): Prisma.negaraWhereInput => {
   if (!search) return {};

   return {
      OR: [{ id: { contains: search, mode: "insensitive" } }, { nama: { contains: search, mode: "insensitive" } }],
   };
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
      data: prisma.negara.findMany({
         take: filter.take,
         skip: filter.skip,
         where,
         select: selectFields,
         orderBy: { nama: "asc" },
      }),
      total: prisma.negara.count({ where }),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

export const updateRepository = async (prisma: PrismaClient, id_negara: string, payload: NegaraPayload) => {
   return await prisma.negara.update({
      where: { id: id_negara },
      data: payload,
   });
};

export const getDetailRepository = async (prisma: PrismaClient, id_negara: string) => {
   return await prisma.negara.findUnique({
      where: { id: id_negara },
      select: selectFields,
   });
};

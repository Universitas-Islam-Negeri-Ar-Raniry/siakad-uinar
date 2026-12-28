import { PrismaClient } from "../../../../../generated/prisma/client";
import type { Prisma } from "../../../../../generated/prisma/client";
import { querystring } from "../../../common/schema";

type PerguruanTinggiLuarUpdate = {
   kode: string | null;
   nama: string;
   nama_singkat: string | null;
};

const selectFields = {
   id: true,
   kode: true,
   nama: true,
   nama_singkat: true,
} as const;

const buildWhere = (search?: string): Prisma.all_ptWhereInput => {
   const keyword = search?.trim();
   if (!keyword) return {};

   return {
      OR: [
         { kode: { contains: keyword, mode: "insensitive" } },
         { nama: { contains: keyword, mode: "insensitive" } },
         { nama_singkat: { contains: keyword, mode: "insensitive" } },
      ],
   };
};

export const getAllRepository = async (prisma: PrismaClient, filter: querystring) => {
   const where = buildWhere(filter.search);

   const queries = {
      data: prisma.all_pt.findMany({
         where,
         take: filter.take,
         skip: filter.skip,
         select: selectFields,
         orderBy: { nama: "asc" },
      }),
      total: prisma.all_pt.count({ where }),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

export const updateRepository = async (prisma: PrismaClient, id: string, payload: PerguruanTinggiLuarUpdate) => {
   return await prisma.all_pt.update({
      where: { id },
      data: payload,
   });
};

export const getDetailRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.all_pt.findUnique({
      where: { id },
      select: selectFields,
   });
};

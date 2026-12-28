import { Prisma, PrismaClient } from "../../../../../../generated/prisma/client";
import { AllPtPayload } from "../../../../../types/all_pt";

const selectFields = {
   id: true,
   kode: true,
   nama: true,
   nama_singkat: true,
} as const;

/** Pencarian berdasarkan kode, nama, atau nama singkat (tidak peka huruf besar/kecil). */
const buildWhere = (search?: string): Prisma.all_ptWhereInput => {
   if (!search) return {};

   return {
      OR: [
         { kode: { contains: search, mode: "insensitive" } },
         { nama: { contains: search, mode: "insensitive" } },
         { nama_singkat: { contains: search, mode: "insensitive" } },
      ],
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
      data: prisma.all_pt.findMany({
         take: filter.take,
         skip: filter.skip,
         where,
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

export const updateRepository = async (prisma: PrismaClient, id_perguruan_tinggi: string, payload: AllPtPayload) => {
   return await prisma.all_pt.update({
      where: { id: id_perguruan_tinggi },
      data: payload,
   });
};

export const getDetailRepository = async (prisma: PrismaClient, id_perguruan_tinggi: string) => {
   return await prisma.all_pt.findUnique({
      where: { id: id_perguruan_tinggi },
      select: selectFields,
   });
};

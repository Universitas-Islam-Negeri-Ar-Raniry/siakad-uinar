import { PrismaClient } from "../../../../../../generated/prisma/client";
import { DateHelper } from "../../../../helpers/date";
import { SistemKuliahPayload } from "../../../../../types/sistem_kuliah";

const selectFields = {
   id: true,
   nama: true,
} as const;

export const getAllRepository = async (
   prisma: PrismaClient,
   filter: {
      take: number;
      skip: number;
   },
) => {
   const queries = {
      data: prisma.sistem_kuliah.findMany({
         take: filter.take,
         skip: filter.skip,
         select: selectFields,
         orderBy: { nama: "asc" },
      }),
      total: prisma.sistem_kuliah.count(),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

export const createRepository = async (prisma: PrismaClient, payload: SistemKuliahPayload) => {
   return await prisma.sistem_kuliah.create({
      data: { ...payload, create_at: DateHelper.now() },
   });
};

export const updateRepository = async (prisma: PrismaClient, id_sistem_kuliah: string, payload: SistemKuliahPayload) => {
   return await prisma.sistem_kuliah.update({
      where: { id: id_sistem_kuliah },
      data: { ...payload, update_at: DateHelper.now() },
   });
};

export const deleteRepository = async (prisma: PrismaClient, id_sistem_kuliah: string) => {
   return await prisma.sistem_kuliah.delete({
      where: { id: id_sistem_kuliah },
   });
};

export const getDetailRepository = async (prisma: PrismaClient, id_sistem_kuliah: string) => {
   return await prisma.sistem_kuliah.findUnique({
      where: { id: id_sistem_kuliah },
      select: selectFields,
   });
};

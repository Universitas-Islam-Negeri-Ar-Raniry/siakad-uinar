import { PrismaClient } from "../../../../../../generated/prisma/client";
import { KelompokPerkuliahanPayload } from "../../../../../types/kelompok_perkuliahan";

export const getAllRepository = async (prisma: PrismaClient, take: number, skip: number) => {
   const queries = {
      data: prisma.kelompok_perkuliahan.findMany({
         orderBy: { urutan: "asc" },
         take,
         skip,
         select: {
            id: true,
            urutan: true,
            nama: true,
         },
      }),
      total: prisma.kelompok_perkuliahan.count(),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

export const getDetailRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.kelompok_perkuliahan.findUnique({
      where: { id },
      select: {
         id: true,
         urutan: true,
         nama: true,
      },
   });
};

export const createRepository = async (prisma: PrismaClient, payload: KelompokPerkuliahanPayload) => {
   return await prisma.kelompok_perkuliahan.create({
      data: payload,
   });
};

export const updateRepository = async (prisma: PrismaClient, id: string, payload: KelompokPerkuliahanPayload) => {
   return await prisma.kelompok_perkuliahan.update({
      where: { id },
      data: payload,
   });
};

export const deleteRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.kelompok_perkuliahan.delete({
      where: { id },
   });
};

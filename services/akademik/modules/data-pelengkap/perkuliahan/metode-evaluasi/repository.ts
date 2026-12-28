import { PrismaClient } from "../../../../../../generated/prisma/client";
import { MetodeEvaluasiPayload } from "../../../../../types/metode_evaluasi";

export const getAllRepository = async (prisma: PrismaClient, take: number, skip: number) => {
   const [data, total] = await Promise.all([
      prisma.metode_evaluasi.findMany({
         take,
         skip: take * skip,
         orderBy: { id: "desc" },
         select: {
            id: true,
            nama: true,
            jenis_evaluasi: {
               select: {
                  nama: true,
               },
            },
         },
      }),
      prisma.metode_evaluasi.count(),
   ]);

   return { data, total };
};

export const getOptionsRepository = async (prisma: PrismaClient) => {
   const queries = {
      jenis_evaluasi: prisma.jenis_evaluasi.findMany({ orderBy: { id: "asc" } }),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

export const createRepository = async (prisma: PrismaClient, data: MetodeEvaluasiPayload) => {
   return await prisma.metode_evaluasi.create({ data });
};

export const updateRepository = async (prisma: PrismaClient, id: number, data: MetodeEvaluasiPayload) => {
   return await prisma.metode_evaluasi.update({ where: { id }, data });
};

export const getDetailRepository = async (prisma: PrismaClient, id: number) => {
   return await prisma.metode_evaluasi.findUnique({
      where: { id },
      select: {
         id: true,
         nama: true,
         id_jenis_evaluasi: true,
      },
   });
};

export const deleteRepository = async (prisma: PrismaClient, id: number) => {
   return await prisma.metode_evaluasi.delete({
      where: { id },
   });
};

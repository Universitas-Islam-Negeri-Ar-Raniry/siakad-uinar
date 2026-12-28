import { PrismaClient } from "../../../../../../generated/prisma/client";
import { KurikulumProdiPayload } from "../../../../../types/kurikulum_prodi";

export const getTotalProgramStudiRepository = async (prisma: PrismaClient, lastKode?: string) => {
   return await prisma.program_studi.count({
      where: {
         ...(lastKode && {
            kode: {
               lte: lastKode,
            },
         }),
      },
   });
};

export const getProgramStudiRepository = async (prisma: PrismaClient, lastKode?: string) => {
   return await prisma.program_studi.findFirst({
      orderBy: {
         kode: "asc",
      },
      where: {
         ...(lastKode && {
            kode: {
               gt: lastKode,
            },
         }),
      },
      select: {
         id: true,
         kode: true,
      },
   });
};

export const getTahunKurikulumRepository = async (prisma: PrismaClient) => {
   return await prisma.tahun_kurikulum.findMany({
      orderBy: {
         tahun: "asc",
      },
      select: {
         id: true,
         tahun: true,
      },
   });
};

export const syncKurikulumProdiRepository = async (prisma: PrismaClient, payload: KurikulumProdiPayload[]) => {
   return await prisma.kurikulum_prodi.createMany({
      data: payload,
      skipDuplicates: true,
   });
};

import { PrismaClient } from "../../../../../../generated/prisma/client";
import { MatakuliahPayload } from "../../../../../types/matakuliah";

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

export const getTahunKurikulumRepository = async (prisma: PrismaClient, lastTahun?: number) => {
   return await prisma.tahun_kurikulum.findFirst({
      orderBy: {
         tahun: "asc",
      },
      where: {
         ...(lastTahun &&
            lastTahun > 0 && {
               tahun: {
                  gt: lastTahun,
               },
            }),
      },
      select: {
         id: true,
         tahun: true,
      },
   });
};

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

export const syncMatakuliahRepository = async (prisma: PrismaClient, payload: MatakuliahPayload[]) => {
   return await prisma.matakuliah.createMany({
      data: payload,
      skipDuplicates: true,
   });
};

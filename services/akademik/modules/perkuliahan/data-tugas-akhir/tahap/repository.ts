import { PrismaClient } from "../../../../../../generated/prisma/client";
import { DateHelper } from "../../../../common/date";
import { TahapTugasAkhirPayload } from "../../../../../types/tahap_tugas_akhir";
import { GetAllFilter } from "./schema";

export const getAllRepository = async (prisma: PrismaClient, filter: GetAllFilter) => {
   const queries = {
      data: prisma.tahap_tugas_akhir.findMany({
         take: filter.take,
         skip: filter.skip,
         select: {
            id: true,
            nama: true,
         },
      }),
      total: prisma.tahap_tugas_akhir.count(),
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
   return await prisma.tahap_tugas_akhir.findUnique({
      where: { id },
      select: {
         id: true,
         nama: true,
      },
   });
};

export const createRepository = async (prisma: PrismaClient, payload: TahapTugasAkhirPayload) => {
   return await prisma.tahap_tugas_akhir.create({
      data: { ...payload, create_at: DateHelper.now() },
   });
};

export const updateRepository = async (prisma: PrismaClient, id: string, payload: TahapTugasAkhirPayload) => {
   return await prisma.tahap_tugas_akhir.update({
      where: { id },
      data: { ...payload, update_at: DateHelper.now() },
   });
};

export const deleteRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.tahap_tugas_akhir.delete({
      where: { id },
   });
};

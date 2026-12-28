import { PrismaClient } from "../../../../../../generated/prisma/client";
import { DateHelper } from "../../../../common/date";
import { UnsurNilaiTugasAkhirPayload } from "../../../../../types/unsur_nilai_tugas_akhir";
import { GetAllFilter } from "./schema";

export const getAllRepository = async (prisma: PrismaClient, filter: GetAllFilter) => {
   const queries = {
      data: prisma.unsur_nilai_tugas_akhir.findMany({
         take: filter.take,
         skip: filter.skip,
      }),
      total: prisma.unsur_nilai_tugas_akhir.count(),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

export const createRepository = async (prisma: PrismaClient, payload: UnsurNilaiTugasAkhirPayload) => {
   return await prisma.unsur_nilai_tugas_akhir.create({
      data: { ...payload, create_at: DateHelper.now() },
   });
};

export const updateRepository = async (prisma: PrismaClient, id: string, payload: UnsurNilaiTugasAkhirPayload) => {
   return await prisma.unsur_nilai_tugas_akhir.update({
      where: { id },
      data: { ...payload, update_at: DateHelper.now() },
   });
};

export const constraintUniqueRepository = async (prisma: PrismaClient, kode: string, id?: string) => {
   return await prisma.unsur_nilai_tugas_akhir.count({
      where: {
         kode,
         ...(id && {
            id: {
               not: id,
            },
         }),
      },
   });
};

export const getDetailRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.unsur_nilai_tugas_akhir.findUnique({
      where: { id },
      select: {
         id: true,
         kode: true,
         nama: true,
      },
   });
};

export const deleteRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.unsur_nilai_tugas_akhir.delete({
      where: { id },
   });
};

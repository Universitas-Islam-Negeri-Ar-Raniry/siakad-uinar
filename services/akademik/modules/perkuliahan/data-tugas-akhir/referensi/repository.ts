import { PrismaClient } from "../../../../../../generated/prisma/client";
import { DateHelper } from "../../../../common/date";
import { IyaTidak } from "../../../../../types/iya_tidak";
import { ReferensiTugasAkhirPayload } from "../../../../../types/referensi_tugas_akhir";

export const getAllRepository = async (
   prisma: PrismaClient,
   filter: {
      take: number;
      skip: number;
      search?: string;
      aktif?: IyaTidak;
   },
) => {
   const queries = {
      data: prisma.referensi_tugas_akhir.findMany({
         take: filter.take,
         skip: filter.skip,
         orderBy: {
            nama: "asc",
         },
         where: {
            ...(filter.search && {
               nama: {
                  contains: filter.search,
                  mode: "insensitive",
               },
            }),
            ...(filter.aktif && {
               aktif: filter.aktif,
            }),
         },
         select: {
            id: true,
            nama: true,
            aktif: true,
         },
      }),
      total: prisma.referensi_tugas_akhir.count({
         where: {
            ...(filter.search && {
               nama: {
                  contains: filter.search,
                  mode: "insensitive",
               },
            }),
            ...(filter.aktif && {
               aktif: filter.aktif,
            }),
         },
      }),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

export const createRepository = async (prisma: PrismaClient, payload: ReferensiTugasAkhirPayload) => {
   return await prisma.referensi_tugas_akhir.create({
      data: { ...payload, create_at: DateHelper.now() },
   });
};

export const updateRepository = async (prisma: PrismaClient, id: string, payload: ReferensiTugasAkhirPayload) => {
   return await prisma.referensi_tugas_akhir.update({
      where: { id },
      data: { ...payload, update_at: DateHelper.now() },
   });
};

export const deleteRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.referensi_tugas_akhir.delete({
      where: { id },
   });
};

export const getDetailRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.referensi_tugas_akhir.findUnique({
      where: {
         id,
      },
      select: {
         id: true,
         nama: true,
         aktif: true,
      },
   });
};

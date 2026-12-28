import { PrismaClient } from "../../../../../../generated/prisma/client";
import { PosisiPekerjaanPayload } from "../../../../../types/posisi_pekerjaan";
import { querystring } from "../../../../common/schema";
import { DateHelper } from "../../../../helpers/date";

export const getAllRepository = async (prisma: PrismaClient, filter: querystring) => {
   const queries = {
      data: prisma.posisi_pekerjaan.findMany({
         take: filter.take,
         skip: filter.skip,
         select: {
            id: true,
            nama: true,
         },
         orderBy: { nama: "asc" },
      }),
      total: prisma.posisi_pekerjaan.count(),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

export const createRepository = async (prisma: PrismaClient, payload: PosisiPekerjaanPayload) => {
   return await prisma.posisi_pekerjaan.create({
      data: { ...payload, create_at: DateHelper.now() },
   });
};

export const updateRepository = async (prisma: PrismaClient, id: string, payload: PosisiPekerjaanPayload) => {
   return await prisma.posisi_pekerjaan.update({
      where: { id },
      data: { ...payload, update_at: DateHelper.now() },
   });
};

export const deleteRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.posisi_pekerjaan.delete({
      where: { id },
   });
};

export const getDetailRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.posisi_pekerjaan.findUnique({
      where: { id },
      select: {
         id: true,
         nama: true,
      },
   });
};

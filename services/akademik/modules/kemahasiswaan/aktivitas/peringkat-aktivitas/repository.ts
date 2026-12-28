import { PrismaClient } from "../../../../../../generated/prisma/client";
import { PeringkatAktivitasPayload } from "../../../../../types/peringkat_aktivitas";
import { DateHelper } from "../../../../common/date";
import { querystring } from "../../../../common/querystring";

export const getAllRepository = async (prisma: PrismaClient, filter: querystring) => {
   const queries = {
      data: prisma.peringkat_aktivitas.findMany({
         take: filter.take,
         skip: filter.skip,
         select: {
            id: true,
            nama: true,
         },
      }),
      total: prisma.peringkat_aktivitas.count(),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

export const createRepository = async (prisma: PrismaClient, payload: PeringkatAktivitasPayload) => {
   return await prisma.peringkat_aktivitas.create({
      data: { ...payload, create_at: DateHelper.now() },
   });
};

export const updateRepository = async (prisma: PrismaClient, id: string, payload: PeringkatAktivitasPayload) => {
   return await prisma.peringkat_aktivitas.update({
      where: { id },
      data: { ...payload, update_at: DateHelper.now() },
   });
};

export const deleteRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.peringkat_aktivitas.delete({
      where: { id },
   });
};

export const getDetailRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.peringkat_aktivitas.findUnique({
      where: { id },
      select: {
         id: true,
         nama: true,
      },
   });
};

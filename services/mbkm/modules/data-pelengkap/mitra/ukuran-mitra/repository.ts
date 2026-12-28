import { PrismaClient } from "../../../../../../generated/prisma/client";
import { UkuranMitraPayload } from "../../../../../types/ukuran_mitra";
import { querystring } from "../../../../common/schema";
import { DateHelper } from "../../../../helpers/date";

export const getAllRepository = async (prisma: PrismaClient, filter: querystring) => {
   const queries = {
      data: prisma.ukuran_mitra.findMany({
         take: filter.take,
         skip: filter.skip,
         select: {
            id: true,
            nama: true,
         },
         orderBy: { nama: "asc" },
      }),
      total: prisma.ukuran_mitra.count(),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

export const createRepository = async (prisma: PrismaClient, payload: UkuranMitraPayload) => {
   return await prisma.ukuran_mitra.create({
      data: { ...payload, create_at: DateHelper.now() },
   });
};

export const updateRepository = async (prisma: PrismaClient, id: string, payload: UkuranMitraPayload) => {
   return await prisma.ukuran_mitra.update({
      where: { id },
      data: { ...payload, update_at: DateHelper.now() },
   });
};

export const deleteRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.ukuran_mitra.delete({
      where: { id },
   });
};

export const getDetailRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.ukuran_mitra.findUnique({
      where: { id },
      select: {
         id: true,
         nama: true,
      },
   });
};

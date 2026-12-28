import { PrismaClient } from "../../../../../../generated/prisma/client";
import { JenisMitraPayload } from "../../../../../types/jenis_mitra";
import { querystring } from "../../../../common/schema";
import { DateHelper } from "../../../../helpers/date";

export const getAllRepository = async (prisma: PrismaClient, filter: querystring) => {
   const queries = {
      data: prisma.jenis_mitra.findMany({
         take: filter.take,
         skip: filter.skip,
         select: {
            id: true,
            nama: true,
         },
         orderBy: { nama: "asc" },
      }),
      total: prisma.jenis_mitra.count(),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

export const createRepository = async (prisma: PrismaClient, payload: JenisMitraPayload) => {
   return await prisma.jenis_mitra.create({
      data: { ...payload, create_at: DateHelper.now() },
   });
};

export const updateRepository = async (prisma: PrismaClient, id: string, payload: JenisMitraPayload) => {
   return await prisma.jenis_mitra.update({
      where: { id },
      data: { ...payload, update_at: DateHelper.now() },
   });
};

export const deleteRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.jenis_mitra.delete({
      where: { id },
   });
};

export const getDetailRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.jenis_mitra.findUnique({
      where: { id },
      select: {
         id: true,
         nama: true,
      },
   });
};

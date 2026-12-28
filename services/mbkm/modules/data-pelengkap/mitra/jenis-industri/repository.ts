import { PrismaClient } from "../../../../../../generated/prisma/client";
import { JenisIndustriPayload } from "../../../../../types/jenis_industri";
import { querystring } from "../../../../common/schema";
import { DateHelper } from "../../../../helpers/date";

export const getAllRepository = async (prisma: PrismaClient, filter: querystring) => {
   const queries = {
      data: prisma.jenis_industri.findMany({
         take: filter.take,
         skip: filter.skip,
         select: {
            id: true,
            nama: true,
         },
         orderBy: { nama: "asc" },
      }),
      total: prisma.jenis_industri.count(),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

export const createRepository = async (prisma: PrismaClient, payload: JenisIndustriPayload) => {
   return await prisma.jenis_industri.create({
      data: { ...payload, create_at: DateHelper.now() },
   });
};

export const updateRepository = async (prisma: PrismaClient, id: string, payload: JenisIndustriPayload) => {
   return await prisma.jenis_industri.update({
      where: { id },
      data: { ...payload, update_at: DateHelper.now() },
   });
};

export const deleteRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.jenis_industri.delete({
      where: { id },
   });
};

export const getDetailRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.jenis_industri.findUnique({
      where: { id },
      select: {
         id: true,
         nama: true,
      },
   });
};

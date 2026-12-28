import { PrismaClient } from "../../../../../../generated/prisma/client";
import { DateHelper } from "../../../../helpers/date";
import { GelombangPayload } from "../../../../../types/gelombang";

export const getAllRepository = async (
   prisma: PrismaClient,
   filter: {
      take: number;
      skip: number;
   },
) => {
   const queries = {
      data: prisma.gelombang.findMany({
         take: filter.take,
         skip: filter.skip,
         select: {
            id: true,
            nama: true,
         },
      }),
      total: prisma.gelombang.count(),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

export const createRepository = async (prisma: PrismaClient, payload: GelombangPayload) => {
   return await prisma.gelombang.create({
      data: { ...payload, create_at: DateHelper.now() },
   });
};

export const updateRepository = async (prisma: PrismaClient, id_gelombang: string, payload: GelombangPayload) => {
   return await prisma.gelombang.update({
      where: { id: id_gelombang },
      data: { ...payload, update_at: DateHelper.now() },
   });
};

export const deleteRepository = async (prisma: PrismaClient, id_gelombang: string) => {
   return await prisma.gelombang.delete({
      where: { id: id_gelombang },
   });
};

export const getDetailRepository = async (prisma: PrismaClient, id_gelombang: string) => {
   return await prisma.gelombang.findUnique({
      where: { id: id_gelombang },
      select: {
         id: true,
         nama: true,
      },
   });
};

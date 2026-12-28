import { PrismaClient } from "../../../../../../generated/prisma/client";
import { DateHelper } from "../../../../common/date";
import { KategoriEdomPayload } from "../../../../../types/kategori_edom";

export const getAllRepository = async (
   prisma: PrismaClient,
   filter: {
      take: number;
      skip: number;
   },
) => {
   const queries = {
      data: prisma.kategori_edom.findMany({
         take: filter.take,
         skip: filter.skip,
         select: {
            id: true,
            nama: true,
         },
      }),
      total: prisma.kategori_edom.count(),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

export const getDetailRepository = async (prisma: PrismaClient, id_kategori_edom: number) => {
   return await prisma.kategori_edom.findUnique({
      where: {
         id: id_kategori_edom,
      },
      select: {
         id: true,
         nama: true,
      },
   });
};

export const createRepository = async (prisma: PrismaClient, payload: KategoriEdomPayload) => {
   return await prisma.kategori_edom.create({
      data: { ...payload, create_at: DateHelper.now() },
   });
};

export const updateRepository = async (prisma: PrismaClient, id_kategori_edom: number, payload: KategoriEdomPayload) => {
   return await prisma.kategori_edom.update({
      where: { id: id_kategori_edom },
      data: { ...payload, update_at: DateHelper.now() },
   });
};

export const deleteRepository = async (prisma: PrismaClient, id_kategori_edom: number) => {
   return await prisma.kategori_edom.delete({
      where: { id: id_kategori_edom },
   });
};

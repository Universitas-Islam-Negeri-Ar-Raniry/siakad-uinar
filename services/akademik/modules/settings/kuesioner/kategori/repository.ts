import { PrismaClient } from "../../../../../../generated/prisma/client";
import { DateHelper } from "../../../../common/date";
import { KategoriKuesionerPayload } from "../../../../../types/kategori_kuesioner";

export const getAllRepository = async (
   prisma: PrismaClient,
   filter: {
      take: number;
      skip: number;
   },
) => {
   const queries = {
      data: prisma.kategori_kuesioner.findMany({
         take: filter.take,
         skip: filter.skip,
         select: {
            id: true,
            nama: true,
         },
      }),
      total: prisma.kategori_kuesioner.count(),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

export const createRepository = async (prisma: PrismaClient, payload: KategoriKuesionerPayload) => {
   return await prisma.kategori_kuesioner.create({
      data: { ...payload, create_at: DateHelper.now() },
   });
};

export const updateRepository = async (prisma: PrismaClient, id_kategori_kuesioner: number, payload: KategoriKuesionerPayload) => {
   return await prisma.kategori_kuesioner.update({
      where: { id: id_kategori_kuesioner },
      data: { ...payload, update_at: DateHelper.now() },
   });
};

export const deleteRepository = async (prisma: PrismaClient, id_kategori_kuesioner: number) => {
   return await prisma.kategori_kuesioner.delete({
      where: { id: id_kategori_kuesioner },
   });
};

export const getDetailRepository = async (prisma: PrismaClient, id_kategori_kuesioner: number) => {
   return await prisma.kategori_kuesioner.findUnique({
      where: { id: id_kategori_kuesioner },
      select: {
         id: true,
         nama: true,
      },
   });
};

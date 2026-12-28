import { PrismaClient } from "../../../../../../generated/prisma/client";
import { DateHelper } from "../../../../common/date";
import { KegiatanAkademikPayload } from "../../../../../types/kegiatan_akademik";

export const getAllRepository = async (
   prisma: PrismaClient,
   filter: {
      take: number;
      skip: number;
   },
) => {
   const queries = {
      data: prisma.kegiatan_akademik.findMany({
         take: filter.take,
         skip: filter.skip,
         select: {
            id: true,
            kode: true,
            nama: true,
         },
      }),
      total: prisma.kegiatan_akademik.count(),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

export const createRepository = async (prisma: PrismaClient, payload: KegiatanAkademikPayload) => {
   return await prisma.kegiatan_akademik.create({
      data: { ...payload, create_at: DateHelper.now() },
   });
};

export const updateRepository = async (prisma: PrismaClient, id: string, payload: KegiatanAkademikPayload) => {
   return await prisma.kegiatan_akademik.update({
      where: { id },
      data: { ...payload, update_at: DateHelper.now() },
   });
};

export const deleteRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.kegiatan_akademik.delete({
      where: { id },
   });
};

export const getDetailRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.kegiatan_akademik.findUnique({
      where: { id },
      select: {
         id: true,
         kode: true,
         nama: true,
      },
   });
};

export const checkDuplicateRepository = async (prisma: PrismaClient, kode: string, id?: string) => {
   return await prisma.kegiatan_akademik.count({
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

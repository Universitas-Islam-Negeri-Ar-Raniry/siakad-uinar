import { PrismaClient } from "../../../../../../generated/prisma/client";
import { DateHelper } from "../../../../common/date";
import { KalenderAkademikPayload } from "../../../../../types/kalender_akademik";

export const getAllRepository = async (
   prisma: PrismaClient,
   filter: {
      take: number;
      skip: number;
   },
) => {
   const queries = {
      data: prisma.kalender_akademik.findMany({
         take: filter.take,
         skip: filter.skip,
         select: {
            id: true,
            tanggal_mulai: true,
            tanggal_selesai: true,
            keterangan: true,
            kegiatan_akademik: {
               select: {
                  nama: true,
               },
            },
            libur_akademik: {
               select: {
                  nama: true,
               },
            },
            periode: {
               select: {
                  nama: true,
               },
            },
         },
      }),
      total: prisma.kalender_akademik.count(),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

export const getDetailRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.kalender_akademik.findUnique({
      where: {
         id,
      },
      select: {
         id: true,
         tanggal_mulai: true,
         tanggal_selesai: true,
         id_kegiatan_akademik: true,
         kegiatan_akademik: {
            select: {
               nama: true,
            },
         },
         keterangan: true,
         id_libur_akademik: true,
         libur_akademik: {
            select: {
               nama: true,
            },
         },
         id_periode: true,
         periode: {
            select: {
               nama: true,
            },
         },
      },
   });
};

export const createRepository = async (prisma: PrismaClient, payload: KalenderAkademikPayload) => {
   return await prisma.kalender_akademik.create({
      data: { ...payload, create_at: DateHelper.now() },
   });
};

export const updateRepository = async (prisma: PrismaClient, id: string, payload: KalenderAkademikPayload) => {
   return await prisma.kalender_akademik.update({
      where: { id },
      data: { ...payload, update_at: DateHelper.now() },
   });
};

export const deleteRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.kalender_akademik.delete({
      where: { id },
   });
};

export const getOptionsFormsRepository = async (prisma: PrismaClient) => {
   const queries = {
      kegiatan_akademik: prisma.kegiatan_akademik.findMany({
         select: {
            id: true,
            nama: true,
         },
      }),
      libur_akademik: prisma.libur_akademik.findMany({
         select: {
            id: true,
            nama: true,
         },
      }),
      periode: prisma.periode.findMany({
         orderBy: {
            id_periode: "desc",
         },
         select: {
            id_periode: true,
            nama: true,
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

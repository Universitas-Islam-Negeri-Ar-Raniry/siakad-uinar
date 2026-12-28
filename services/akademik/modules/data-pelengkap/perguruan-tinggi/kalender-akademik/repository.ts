import { PrismaClient } from "../../../../../../generated/prisma/client";
import { KalenderAkademikPayload } from "../../../../../types/kalender_akademik";

export const getAllRepository = async (prisma: PrismaClient, take: number, skip: number) => {
   const [total, data] = await Promise.all([
      prisma.kalender_akademik.count(),
      prisma.kalender_akademik.findMany({
         take,
         skip,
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
      }),
   ]);

   return { data, total };
};

export const getOptionsRepository = async (prisma: PrismaClient) => {
   const queries = {
      kegiatan_akademik: prisma.kegiatan_akademik.findMany({ orderBy: { nama: "asc" } }),
      libur_akademik: prisma.libur_akademik.findMany({ orderBy: { id: "asc" } }),
      periode: prisma.periode.findMany({
         orderBy: { id_periode: "desc" },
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

export const createRepository = async (prisma: PrismaClient, payload: KalenderAkademikPayload) => {
   return await prisma.kalender_akademik.create({ data: payload });
};

export const updateRepository = async (prisma: PrismaClient, id: string, payload: KalenderAkademikPayload) => {
   return await prisma.kalender_akademik.update({
      where: { id },
      data: payload,
   });
};

export const deleteRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.kalender_akademik.delete({
      where: { id },
   });
};

export const getDetailRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.kalender_akademik.findUnique({
      where: { id },
      select: {
         id: true,
         id_periode: true,
         tanggal_mulai: true,
         tanggal_selesai: true,
         id_kegiatan_akademik: true,
         keterangan: true,
         id_libur_akademik: true,
      },
   });
};

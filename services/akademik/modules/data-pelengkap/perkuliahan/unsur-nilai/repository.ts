import { PrismaClient } from "../../../../../../generated/prisma/client";
import { UnsurNilaiPayload } from "../../../../../types/unsur_nilai";

export const getAllRepository = async (prisma: PrismaClient, take: number, skip: number) => {
   const queries = {
      data: prisma.unsur_nilai.findMany({
         take,
         skip: take * skip,
         select: {
            id: true,
            kode: true,
            nama: true,
            nama_singkat: true,
            metode_evaluasi: {
               select: {
                  nama: true,
                  jenis_evaluasi: {
                     select: {
                        nama: true,
                     },
                  },
               },
            },
            kelompok_unsur_nilai: {
               select: {
                  nama: true,
               },
            },
         },
      }),
      total: prisma.unsur_nilai.count(),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

export const getOptionsRepository = async (prisma: PrismaClient) => {
   const queries = {
      metode_evaluasi: prisma.metode_evaluasi.findMany({
         orderBy: { nama: "asc" },
         select: {
            id: true,
            nama: true,
         },
      }),
      kelompok_unsur_nilai: prisma.kelompok_unsur_nilai.findMany({
         orderBy: { nama: "asc" },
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

export const unsurNilaiUnique = async (prisma: PrismaClient, kode: string) => {
   return await prisma.unsur_nilai.count({
      where: {
         kode: {
            equals: kode,
            mode: "insensitive",
         },
      },
   });
};

export const unsurNilaiUniqueUpdate = async (prisma: PrismaClient, kode: string, id: string) => {
   return await prisma.unsur_nilai.count({
      where: {
         id: { not: id },
         kode: {
            equals: kode,
            mode: "insensitive",
         },
      },
   });
};

export const createRepository = async (prisma: PrismaClient, data: UnsurNilaiPayload) => {
   return await prisma.unsur_nilai.create({ data });
};

export const updateRepository = async (prisma: PrismaClient, id_unsur_nilai: string, data: UnsurNilaiPayload) => {
   return await prisma.unsur_nilai.update({
      where: { id: id_unsur_nilai },
      data,
   });
};

export const deleteRepository = async (prisma: PrismaClient, id_unsur_nilai: string) => {
   return await prisma.unsur_nilai.delete({
      where: { id: id_unsur_nilai },
   });
};

export const getDetailRepository = async (prisma: PrismaClient, id_unsur_nilai: string) => {
   return await prisma.unsur_nilai.findUnique({
      where: { id: id_unsur_nilai },
      select: {
         id: true,
         kode: true,
         nama: true,
         nama_singkat: true,
         id_metode_evaluasi: true,
      },
   });
};

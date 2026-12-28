import { PrismaClient } from "../../../../../../generated/prisma/client";
import { JenisKegiatanPendukungPayload } from "../../../../../types/jenis_kegiatan_pendukung";

export const getAllRepository = async (prisma: PrismaClient, take: number, skip: number) => {
   const queries = {
      data: prisma.jenis_kegiatan_pendukung.findMany({
         orderBy: {
            kode: "asc",
         },
         take,
         skip,
         select: {
            id: true,
            kode: true,
            nama: true,
         },
      }),
      total: prisma.jenis_kegiatan_pendukung.count(),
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
   return await prisma.jenis_kegiatan_pendukung.findUnique({
      where: {
         id,
      },
      select: {
         id: true,
         kode: true,
         nama: true,
      },
   });
};

export const createRepository = async (prisma: PrismaClient, payload: JenisKegiatanPendukungPayload) => {
   return await prisma.jenis_kegiatan_pendukung.create({
      data: payload,
   });
};

export const updateRepository = async (prisma: PrismaClient, id: string, payload: JenisKegiatanPendukungPayload) => {
   return await prisma.jenis_kegiatan_pendukung.update({
      where: { id },
      data: payload,
   });
};

export const deleteRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.jenis_kegiatan_pendukung.delete({
      where: { id },
   });
};

export const uniqueJenisKegiatanPendukung = async (prisma: PrismaClient, kode: string) => {
   return await prisma.jenis_kegiatan_pendukung.count({
      where: {
         kode: {
            equals: kode,
            mode: "insensitive",
         },
      },
   });
};

export const uniqueJenisKegiatanPendukungUpdate = async (prisma: PrismaClient, kode: string, id: string) => {
   return await prisma.jenis_kegiatan_pendukung.count({
      where: {
         id: { not: id },
         kode: {
            equals: kode,
            mode: "insensitive",
         },
      },
   });
};

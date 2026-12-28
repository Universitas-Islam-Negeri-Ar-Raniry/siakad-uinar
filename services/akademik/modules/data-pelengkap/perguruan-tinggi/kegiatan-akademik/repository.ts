import { PrismaClient } from "../../../../../../generated/prisma/client";
import { KegiatanAkademikPayload } from "../../../../../types/kegiatan_akademik";

export const getAllRepository = async (prisma: PrismaClient, take: number, skip: number) => {
   const [data, total] = await Promise.all([
      prisma.kegiatan_akademik.findMany({
         take,
         skip: take * skip,
         select: {
            id: true,
            kode: true,
            nama: true,
         },
      }),
      prisma.kegiatan_akademik.count(),
   ]);

   return { data, total };
};

export const kegiatanAkademikUnique = async (prisma: PrismaClient, kode: string) => {
   return await prisma.kegiatan_akademik.count({
      where: {
         kode: {
            equals: kode,
            mode: "insensitive",
         },
      },
   });
};

export const kegiatanAkademikUniqueUpdate = async (prisma: PrismaClient, kode: string, id: string) => {
   return await prisma.kegiatan_akademik.count({
      where: {
         id: {
            not: id,
         },
         kode: {
            equals: kode,
            mode: "insensitive",
         },
      },
   });
};

export const createRepository = async (prisma: PrismaClient, payload: KegiatanAkademikPayload) => {
   return await prisma.kegiatan_akademik.create({
      data: payload,
   });
};

export const updateRepository = async (prisma: PrismaClient, id: string, payload: KegiatanAkademikPayload) => {
   return await prisma.kegiatan_akademik.update({
      where: { id },
      data: payload,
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

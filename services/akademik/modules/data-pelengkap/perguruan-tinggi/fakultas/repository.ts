import { PrismaClient } from "../../../../../../generated/prisma/client";
import { DekanPayload } from "../../../../../types/dekan";
import { FakultasPayload } from "../../../../../types/fakultas";

export const getAllRepository = async (prisma: any, take: number = 25, skip: number = 0) => {
   const [data, total] = await Promise.all([
      prisma.fakultas.findMany({
         take,
         skip: take * skip,
         select: {
            id: true,
            kode: true,
            nama: true,
            nama_singkat: true,
            dekan: {
               select: {
                  nama_dekan: true,
                  nama_wakil_dekan_1: true,
                  nama_wakil_dekan_2: true,
                  nama_wakil_dekan_3: true,
                  nama_wakil_dekan_4: true,
               },
            },
         },
      }),
      prisma.fakultas.count(),
   ]);

   return { data, total };
};

export const getDetailRepository = async (prisma: any, id: string) => {
   return await prisma.fakultas.findUnique({
      where: { id },
      select: {
         id: true,
         kode: true,
         nama: true,
         nama_en: true,
         nama_singkat: true,
         alamat: true,
         telepon: true,
         visi: true,
         misi: true,
         dekan: {
            select: {
               dekan: true,
               nama_dekan: true,
               wakil_dekan_1: true,
               nama_wakil_dekan_1: true,
               wakil_dekan_2: true,
               nama_wakil_dekan_2: true,
               wakil_dekan_3: true,
               nama_wakil_dekan_3: true,
               wakil_dekan_4: true,
               nama_wakil_dekan_4: true,
            },
         },
      },
   });
};

export const fakultasKodeUniqueRepository = async (prisma: any, kode: string) => {
   return await prisma.fakultas.count({
      where: {
         kode: {
            equals: kode,
            mode: "insensitive",
         },
      },
   });
};

export const fakultasKodeUniqueUpdateRepository = async (prisma: any, kode: string, id_fakultas: string) => {
   return await prisma.fakultas.count({
      where: {
         id: {
            not: id_fakultas,
         },
         kode: {
            equals: kode,
            mode: "insensitive",
         },
      },
   });
};

export const createFakultasRepository = async (prisma: any, payload: FakultasPayload) => {
   return await prisma.fakultas.create({
      data: payload,
      select: { id: true },
   });
};

export const updateFakultasRepository = async (prisma: any, id_fakultas: string, payload: FakultasPayload) => {
   return await prisma.fakultas.update({
      where: { id: id_fakultas },
      data: payload,
   });
};

export const syncPejabatRepository = async (prisma: any, payload: DekanPayload) => {
   return await prisma.dekan.upsert({
      where: {
         id_fakultas: payload.id_fakultas,
      },
      create: payload,
      update: payload,
   });
};

export const deleteRepository = async (prisma: PrismaClient, id_fakultas: string) => {
   return await prisma.$transaction(async (tx) => {
      await tx.dekan.deleteMany({
         where: { id_fakultas },
      });

      await tx.fakultas.delete({
         where: { id: id_fakultas },
      });
   });
};

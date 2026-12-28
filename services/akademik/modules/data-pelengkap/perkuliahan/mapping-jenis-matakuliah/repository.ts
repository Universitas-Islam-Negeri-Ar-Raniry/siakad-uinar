import { PrismaClient } from "../../../../../../generated/prisma/client";
import { MappingJenisMatakuliahPayload } from "../../../../../types/mapping_jenis_matakuliah";

export const getAllRepository = async (prisma: PrismaClient, take: number, skip: number) => {
   const [data, total] = await Promise.all([
      prisma.mapping_jenis_matakuliah.findMany({
         take,
         skip,
         select: {
            id: true,
            id_jenis_matakuliah: true,
            nama: true,
            jenis_matakuliah: {
               select: {
                  nama: true,
               },
            },
            jenis_aktivitas_mahasiswa: {
               select: {
                  nama: true,
               },
            },
         },
      }),
      prisma.mapping_jenis_matakuliah.count(),
   ]);

   return { data, total };
};

export const getOptionsRepository = async (prisma: PrismaClient) => {
   const queries = {
      jenis_matakuliah: prisma.jenis_matakuliah.findMany({ orderBy: { id: "asc" } }),
      jenis_aktivitas_mahasiswa: prisma.jenis_aktivitas_mahasiswa.findMany({
         select: {
            id: true,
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

export const createRepository = async (prisma: PrismaClient, payload: MappingJenisMatakuliahPayload) => {
   return await prisma.mapping_jenis_matakuliah.create({
      data: payload,
   });
};

export const updateRepository = async (prisma: PrismaClient, id: string, payload: MappingJenisMatakuliahPayload) => {
   return await prisma.mapping_jenis_matakuliah.update({
      where: { id },
      data: payload,
   });
};

export const deleteRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.mapping_jenis_matakuliah.delete({
      where: { id },
   });
};

export const getDetailRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.mapping_jenis_matakuliah.findUnique({
      where: { id },
      select: {
         id: true,
         id_jenis_matakuliah: true,
         nama: true,
      },
   });
};

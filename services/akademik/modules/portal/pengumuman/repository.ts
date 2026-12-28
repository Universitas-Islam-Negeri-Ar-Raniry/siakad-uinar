import { PrismaClient } from "../../../../../generated/prisma/client";
import { DateHelper } from "../../../common/date";
import { PengumumanPayload } from "../../../../types/pengumuman";

export const getAllRepository = async (
   prisma: PrismaClient,
   filter: {
      take: number;
      skip: number;
      search?: string;
   },
) => {
   const queries = {
      data: prisma.pengumuman.findMany({
         where: {
            ...(filter.search && {
               OR: [
                  {
                     judul: {
                        contains: filter.search,
                        mode: "insensitive",
                     },
                  },
               ],
            }),
         },
         orderBy: {
            id: "desc",
         },
         select: {
            id: true,
            judul: true,
            create_at: true,
            fakultas: {
               select: {
                  nama: true,
               },
            },
            program_studi: {
               select: {
                  nama: true,
                  tingkat_pend: {
                     select: {
                        jenjang: true,
                     },
                  },
               },
            },
            aktif: true,
            prioritas: true,
         },
      }),
      total: prisma.pengumuman.count({
         where: {
            ...(filter.search && {
               OR: [
                  {
                     judul: {
                        contains: filter.search,
                        mode: "insensitive",
                     },
                  },
               ],
            }),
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

export const getOptionsRepository = async (prisma: PrismaClient) => {
   const queries = {
      fakultas: prisma.fakultas.findMany({
         orderBy: {
            nama: "asc",
         },
         select: {
            id: true,
            nama: true,
         },
      }),
      program_studi: prisma.program_studi.findMany({
         orderBy: [
            {
               tingkat_pend: {
                  jenjang: "asc",
               },
            },
            {
               nama: "asc",
            },
         ],
         select: {
            id: true,
            id_fakultas: true,
            nama: true,
            tingkat_pend: {
               select: {
                  jenjang: true,
               },
            },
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

export const createRepository = async (prisma: PrismaClient, payload: PengumumanPayload) => {
   return await prisma.pengumuman.create({
      data: { ...payload, create_at: DateHelper.now() },
   });
};

export const updateRepository = async (prisma: PrismaClient, id: string, payload: PengumumanPayload) => {
   return await prisma.pengumuman.update({
      where: { id },
      data: { ...payload, update_at: DateHelper.now() },
   });
};

export const deleteRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.pengumuman.delete({
      where: { id },
   });
};

export const getDetailRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.pengumuman.findUnique({
      where: {
         id,
      },
      select: {
         id: true,
         id_fakultas: true,
         id_program_studi: true,
         judul: true,
         pengumuman: true,
         link_file: true,
         aktif: true,
         prioritas: true,
      },
   });
};

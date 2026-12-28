import { PrismaClient } from "../../../../../../generated/prisma/client";
import { ruang_kuliahWhereInput } from "../../../../../../generated/prisma/models";
import { querystring } from "../../../../common/querystring";

export const getAllRepository = async (prisma: PrismaClient, filter: querystring) => {
   const whereOR: ruang_kuliahWhereInput[] = [
      {
         kode: {
            contains: filter.search,
            mode: "insensitive",
         },
      },
      {
         nama: {
            contains: filter.search,
            mode: "insensitive",
         },
      },
      {
         keterangan: {
            contains: filter.search,
            mode: "insensitive",
         },
      },
   ];

   const where: ruang_kuliahWhereInput = {
      ...(whereOR && {
         OR: whereOR,
      }),
   };

   const [data, total] = await Promise.all([
      prisma.ruang_kuliah.findMany({
         orderBy: { kode: "asc" },
         take: filter.take,
         skip: filter.skip,
         where,
         select: {
            id: true,
            kode: true,
            nama: true,
            kapasitas: true,
            keterangan: true,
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
         },
      }),
      prisma.ruang_kuliah.count({ where }),
   ]);

   return { data, total };
};

export const getDetailRepository = async (prisma: any, id: string) => {
   return await prisma.ruang_kuliah.findUnique({
      where: { id },
      select: {
         id: true,
         kode: true,
         nama: true,
         id_fakultas: true,
         id_program_studi: true,
         kapasitas: true,
         keterangan: true,
      },
   });
};

export const checkDuplicateKodeRepository = async (prisma: any, kode: string) => {
   return await prisma.ruang_kuliah.count({
      where: {
         kode: {
            equals: kode,
            mode: "insensitive",
         },
      },
   });
};

export const checkUpdateDuplicateKodeRepository = async (prisma: any, id: string, kode: string) => {
   return await prisma.ruang_kuliah.count({
      where: {
         kode: {
            equals: kode,
            mode: "insensitive",
         },
         id: { not: id },
      },
   });
};

export const createRepository = async (prisma: any, data: Record<string, any>) => {
   return await prisma.ruang_kuliah.create({
      data,
   });
};

export const updateRepository = async (prisma: any, id: string, data: Record<string, any>) => {
   return await prisma.ruang_kuliah.update({
      where: { id },
      data,
   });
};

export const deleteRepository = async (prisma: any, id: string) => {
   return await prisma.ruang_kuliah.delete({
      where: { id },
   });
};

export const getOptionsRepository = async (prisma: any) => {
   const [fakultas, program_studi] = await Promise.all([
      prisma.fakultas.findMany({
         orderBy: { nama: "asc" },
         select: {
            id: true,
            nama: true,
         },
      }),
      prisma.program_studi.findMany({
         orderBy: { nama: "asc" },
         select: {
            id: true,
            nama: true,
            id_fakultas: true,
            tingkat_pend: {
               select: {
                  jenjang: true,
               },
            },
         },
      }),
   ]);

   return { fakultas, program_studi };
};

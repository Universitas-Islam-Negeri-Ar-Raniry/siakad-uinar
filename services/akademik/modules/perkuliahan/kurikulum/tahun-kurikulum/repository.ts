import { PrismaClient } from "../../../../../../generated/prisma/client";
import { KurikulumProdiPayload } from "../../../../../types/kurikulum_prodi";
import { TahunKurikulumPayload } from "../../../../../types/tahun_kurikulum";

export const getAllRepository = async (prisma: PrismaClient, take: number, skip: number) => {
   const [data, total] = await Promise.all([
      prisma.tahun_kurikulum.findMany({
         take,
         skip,
         orderBy: {
            tahun: "desc",
         },
         select: {
            id: true,
            tahun: true,
            tanggal_awal: true,
            tanggal_akhir: true,
            keterangan: true,
            periode: {
               select: {
                  nama: true,
               },
            },
            kurikulum_prodi: {
               select: {
                  jenis: true,
               },
            },
         },
      }),
      prisma.tahun_kurikulum.count(),
   ]);

   return { data, total };
};

export const getDetailRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.tahun_kurikulum.findUnique({
      where: { id },
      select: {
         id: true,
         tahun: true,
         tanggal_awal: true,
         tanggal_akhir: true,
         id_periode: true,
         keterangan: true,
         periode: {
            select: {
               nama: true,
            },
         },
      },
   });
};

export const checkKurikulumUnique = async (prisma: PrismaClient, tahun: number, id_periode: number) => {
   return await prisma.tahun_kurikulum.count({ where: { tahun, id_periode } });
};

export const checkUpdateKurikulumUnique = async (prisma: PrismaClient, id: string, tahun: number, id_periode: number) => {
   return await prisma.tahun_kurikulum.count({ where: { tahun, id_periode, id: { not: id } } });
};

export const createRepository = async (prisma: PrismaClient, data: TahunKurikulumPayload) => {
   return await prisma.tahun_kurikulum.create({
      data,
   });
};

export const updateRepository = async (prisma: PrismaClient, id: string, data: TahunKurikulumPayload) => {
   return await prisma.tahun_kurikulum.update({
      where: { id },
      data,
   });
};

export const deleteRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.tahun_kurikulum.delete({
      where: { id },
   });
};

export const getOptionsRepository = async (prisma: PrismaClient) => {
   const queries = {
      periode: prisma.periode.findMany({
         orderBy: { id_periode: "desc" },
         select: {
            id_periode: true,
            nama: true,
         },
      }),
      tingkat_pend: prisma.tingkat_pend.findMany({
         orderBy: { jenjang: "asc" },
         select: {
            id: true,
            jenjang: true,
            keterangan: true,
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

export const getDetailOBERepository = async (prisma: PrismaClient, id: string) => {
   const queries = {
      program_studi: prisma.program_studi.findMany({
         select: {
            id: true,
            kode: true,
            nama: true,
            id_fakultas: true,
            tingkat_pend: {
               select: {
                  jenjang: true,
               },
            },
            fakultas: {
               select: {
                  id: true,
                  nama: true,
               },
            },
         },
      }),
      obe: prisma.kurikulum_prodi.findMany({
         where: {
            id_tahun_kurikulum: id,
         },
         select: {
            id: true,
            id_program_studi: true,
            jenis: true,
            target_cpl: true,
            target_cpmk: true,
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

export const syncOBEKurikulumProdi = async (prisma: PrismaClient, payload: KurikulumProdiPayload[]) => {
   return await Promise.all(
      payload.map((item) => {
         return prisma.kurikulum_prodi.upsert({
            where: {
               id_tahun_kurikulum_id_program_studi: {
                  id_tahun_kurikulum: item.id_tahun_kurikulum,
                  id_program_studi: item.id_program_studi,
               },
            },
            create: {
               ...item,
               create_at: new Date(),
            },
            update: {
               ...item,
               update_at: new Date(),
            },
         });
      }),
   );
};

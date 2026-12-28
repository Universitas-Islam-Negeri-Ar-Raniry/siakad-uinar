import { PrismaClient } from "../../../../../../generated/prisma/client";
import { MatakuliahPrasyaratPayload } from "../../../../../types/matakuliah_prasyarat";

export const getTotalMatakuliahKurikulumRepository = async (prisma: PrismaClient) => {
   return await prisma.matakuliah_kurikulum.count();
};

export const getBatchMatakuliahKurikulumRepository = async (prisma: PrismaClient, lastID: string, limit: number) => {
   return await prisma.matakuliah_kurikulum.findMany({
      take: limit,
      where: {
         ...(lastID && {
            id: {
               gt: lastID,
            },
         }),
      },
      orderBy: {
         id: "asc",
      },
      select: {
         id: true,
         id_program_studi: true,
         program_studi: {
            select: {
               kode: true,
            },
         },
         matakuliah: {
            select: {
               kode: true,
            },
         },
         kurikulum_prodi: {
            select: {
               id_tahun_kurikulum: true,
               tahun_kurikulum: {
                  select: {
                     tahun: true,
                  },
               },
            },
         },
      },
   });
};

export const getIDMatakuliahKurikulum = async (
   prisma: PrismaClient,
   kodeMatkulSyarat: string[],
   id_program_studi: string,
   id_tahun_kurikulum: string,
) => {
   const data = await prisma.matakuliah_kurikulum.findMany({
      where: {
         matakuliah: {
            kode: {
               in: kodeMatkulSyarat,
            },
         },
         id_program_studi,
         kurikulum_prodi: {
            id_tahun_kurikulum,
         },
      },
      select: {
         id: true,
         matakuliah: {
            select: {
               kode: true,
            },
         },
         kurikulum_prodi: {
            select: {
               tahun_kurikulum: {
                  select: {
                     tahun: true,
                  },
               },
            },
         },
         program_studi: {
            select: {
               kode: true,
            },
         },
      },
   });

   return data.reduce<Record<string, Record<string, Record<string, string>>>>((result, item) => {
      const programStudiKode = item.program_studi.kode;
      const tahun = String(item.kurikulum_prodi.tahun_kurikulum.tahun);
      const kodeMatkul = item.matakuliah.kode;

      result[programStudiKode] ??= {};
      result[programStudiKode][tahun] ??= {};
      result[programStudiKode][tahun][kodeMatkul] = item.id;

      return result;
   }, {});
};

export const upsertParentPrasyaratRepository = async (prisma: PrismaClient, id_matakuliah_kurikulum: string) => {
   return await prisma.parent_prasyarat.upsert({
      where: { id_matakuliah_kurikulum },
      create: { id_matakuliah_kurikulum },
      update: { id_matakuliah_kurikulum },
      select: {
         id: true,
      },
   });
};

export const submitMatakuliahPrasyaratRepository = async (prisma: PrismaClient, payload: MatakuliahPrasyaratPayload[]) => {
   return await prisma.matakuliah_prasyarat.createMany({
      data: payload,
      skipDuplicates: true,
   });
};

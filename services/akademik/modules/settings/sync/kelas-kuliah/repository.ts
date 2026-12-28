import { PrismaClient } from "../../../../../../generated/prisma/client";
import { KelasKuliahPayload } from "../../../../../types/kelas_kuliah";
import { KelasKuliahDosenPengajarPayload } from "../../../../../types/kelas_kuliah_dosen_pengajar";
import { SebaranKelasPayload } from "../../../../../types/sebaran_kelas";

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
         id_matakuliah: true,
         program_studi: {
            select: {
               kode: true,
            },
         },
         kurikulum_prodi: {
            select: {
               id: true,
               id_tahun_kurikulum: true,
               tahun_kurikulum: {
                  select: {
                     tahun: true,
                  },
               },
            },
         },
         matakuliah: {
            select: {
               kode: true,
            },
         },
      },
   });
};

export const submitKelasKuliahRepository = async (prisma: PrismaClient, payload: KelasKuliahPayload[]) => {
   return await prisma.kelas_kuliah.createManyAndReturn({
      data: payload,
      skipDuplicates: true,
      select: {
         id: true,
         id_sevima: true,
      },
   });
};

export const submitDosenPengajarRepository = async (prisma: PrismaClient, payload: KelasKuliahDosenPengajarPayload[]) => {
   return await prisma.kelas_kuliah_dosen_pengajar.createMany({
      data: payload,
   });
};

export const getDaftarProdiSebaranRepository = async (prisma: PrismaClient) => {
   return await prisma.program_studi.findMany({
      select: {
         id: true,
         kode: true,
      },
   });
};

export const submitSebaranKelasRepository = async (prisma: PrismaClient, payload: SebaranKelasPayload[]) => {
   return await prisma.sebaran_kelas.createMany({
      data: payload,
      skipDuplicates: true,
   });
};

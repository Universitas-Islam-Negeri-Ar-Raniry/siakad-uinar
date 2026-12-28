import { PrismaClient } from "../../../../../generated/prisma/client";

export const getRiwayatPendidikanRepository = async (prisma: PrismaClient, nim: string) => {
   return await prisma.riwayat_pendidikan.findUnique({
      where: {
         nim,
      },
      select: {
         id: true,
      },
   });
};

export const getNilaiKrsRepository = async (prisma: PrismaClient, id_riwayat_pendidikan: string) => {
   return await prisma.krs.findMany({
      orderBy: {
         id_periode: "desc",
      },
      where: {
         id_riwayat_pendidikan,
      },
      select: {
         id: true,
         id_periode: true,
         periode: {
            select: {
               nama: true,
            },
         },
         krs_detail: {
            orderBy: {
               kelas_kuliah: {
                  matakuliah: {
                     nama: "asc",
                  },
               },
            },
            select: {
               id: true,
               nilai_angka: true,
               nilai_huruf: true,
               nilai_detail: true,
               kelas_kuliah: {
                  select: {
                     nama: true,
                     matakuliah: {
                        select: {
                           kode: true,
                           nama: true,
                           sks: true,
                        },
                     },
                  },
               },
            },
         },
      },
   });
};

export const getRencanaEvaluasiRepository = async (prisma: PrismaClient, ids: string[]) => {
   if (ids.length === 0) {
      return [];
   }

   return await prisma.rencana_evaluasi.findMany({
      where: {
         id: {
            in: ids,
         },
      },
      select: {
         id: true,
         bobot: true,
         unsur_nilai: {
            select: {
               nama: true,
            },
         },
      },
   });
};

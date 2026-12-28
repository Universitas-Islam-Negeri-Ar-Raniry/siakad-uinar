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

export const getKartuHasilStudiRepository = async (prisma: PrismaClient, id_riwayat_pendidikan: string) => {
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
         status_semester: {
            select: {
               semester: true,
               ips: true,
               ipk: true,
               sks_semester: true,
               total_sks: true,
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
               nilai_indeks: true,
               nilai_bobot: true,
               nilai_huruf: true,
               transkrip: true,
               kelas_kuliah: {
                  select: {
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

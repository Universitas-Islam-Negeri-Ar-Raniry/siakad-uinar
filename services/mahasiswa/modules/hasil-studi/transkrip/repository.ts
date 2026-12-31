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

export const getTranskripRepository = async (prisma: PrismaClient, id_riwayat_pendidikan: string) => {
   const [krsDetail, matakuliahKonversi] = await Promise.all([
      prisma.krs_detail.findMany({
         where: {
            krs: {
               id_riwayat_pendidikan,
            },
            transkrip: "IYA",
         },
         select: {
            nilai_huruf: true,
            nilai_indeks: true,
            nilai_bobot: true,
            is_lulus: true,
            kelas_kuliah: {
               select: {
                  matakuliah: {
                     select: {
                        kode: true,
                        nama: true,
                        sks: true,
                     },
                  },
                  matakuliah_kurikulum: {
                     select: {
                        semester: true,
                     },
                  },
               },
            },
         },
      }),
      prisma.matakuliah_konversi.findMany({
         where: {
            id_riwayat_pendidikan,
            transkrip: "IYA",
         },
         select: {
            nilai_huruf: true,
            nilai_indeks: true,
            nilai_bobot: true,
            matakuliah_kurikulum: {
               select: {
                  semester: true,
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
      }),
   ]);

   return { krsDetail, matakuliahKonversi };
};

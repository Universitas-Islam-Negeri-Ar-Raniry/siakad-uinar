import { PrismaClient } from "../../../../../generated/prisma/client";

export const getRiwayatPendidikanRepository = async (prisma: PrismaClient, nim: string) => {
   return await prisma.riwayat_pendidikan.findUnique({
      where: {
         nim,
      },
      select: {
         id: true,
         id_prodi: true,
         id_tahun_kurikulum: true,
      },
   });
};

export const getKurikulumMahasiswaRepository = async (
   prisma: PrismaClient,
   filter: {
      id_program_studi: string;
      id_tahun_kurikulum: string;
      id_riwayat_pendidikan: string;
   },
) => {
   return await prisma.matakuliah_kurikulum.findMany({
      orderBy: {
         semester: "asc",
      },
      where: {
         id_program_studi: filter.id_program_studi,
         kurikulum_prodi: {
            id_tahun_kurikulum: filter.id_tahun_kurikulum,
            id_program_studi: filter.id_program_studi,
         },
      },
      select: {
         semester: true,
         status: true,
         matakuliah: {
            select: {
               kode: true,
               nama: true,
               sks: true,
            },
         },
         kelas_kuliah: {
            where: {
               id_program_studi: filter.id_program_studi,
               id_tahun_kurikulum: filter.id_tahun_kurikulum,
               krs_detail: {
                  some: {
                     krs: {
                        id_riwayat_pendidikan: filter.id_riwayat_pendidikan,
                     },
                  },
               },
            },
            select: {
               matakuliah: {
                  select: {
                     kode: true,
                     nama: true,
                     sks: true,
                  },
               },
               krs_detail: {
                  where: {
                     krs: {
                        id_riwayat_pendidikan: filter.id_riwayat_pendidikan,
                     },
                  },
                  select: {
                     nilai_huruf: true,
                     is_lulus: true,
                     krs: {
                        select: {
                           status_semester: {
                              select: {
                                 semester: true,
                              },
                           },
                        },
                     },
                  },
               },
            },
         },
         matakuliah_konversi: {
            where: {
               id_riwayat_pendidikan: filter.id_riwayat_pendidikan,
            },
            select: {
               nilai_huruf: true,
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
         },
      },
   });
};

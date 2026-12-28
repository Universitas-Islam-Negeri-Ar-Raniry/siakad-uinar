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

export const getRiwayatKrsRepository = async (prisma: PrismaClient, id_riwayat_pendidikan: string) => {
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
         status: true,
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
                     kelas_kuliah_jadwal: {
                        take: 1,
                        orderBy: {
                           sesi: "asc",
                        },
                        select: {
                           tanggal: true,
                           jam_mulai: {
                              select: {
                                 waktu: true,
                              },
                           },
                           jam_selesai: {
                              select: {
                                 waktu: true,
                              },
                           },
                        },
                     },
                     kelas_kuliah_dosen_pengajar: {
                        take: 1,
                        orderBy: {
                           id: "desc",
                        },
                        select: {
                           nip_dosen_pengajar: true,
                           nama_dosen_pengajar: true,
                        },
                     },
                  },
               },
            },
         },
      },
   });
};

import type { Prisma, PrismaClient } from "../../../../../generated/prisma/client";

const diajarOleh = (nip: string) =>
   ({
      kelas_kuliah_dosen_pengajar: {
         some: {
            nip_dosen_pengajar: nip,
         },
      },
   }) satisfies Prisma.kelas_kuliahWhereInput;

export const getOptionsRepository = async (prisma: PrismaClient, nip: string) => {
   return await prisma.periode.findMany({
      where: {
         kelas_kuliah: {
            some: diajarOleh(nip),
         },
      },
      orderBy: {
         id_periode: "desc",
      },
      select: {
         id_periode: true,
         nama: true,
         status: true,
      },
   });
};

export const getJadwalSemesterRepository = async (
   prisma: PrismaClient,
   filter: {
      nip: string;
      id_periode: number;
   },
) => {
   return await prisma.kelas_kuliah.findMany({
      where: {
         id_periode: filter.id_periode,
         ...diajarOleh(filter.nip),
      },
      select: {
         id: true,
         nama: true,
         jumlah_pertemuan: true,
         matakuliah: {
            select: {
               kode: true,
               nama: true,
               sks: true,
            },
         },
         kelas_kuliah_dosen_pengajar: {
            orderBy: {
               id: "asc",
            },
            select: {
               nama_dosen_pengajar: true,
               status: true,
            },
         },
         kelas_kuliah_jadwal: {
            orderBy: {
               sesi: "asc",
            },
            select: {
               id: true,
               sesi: true,
               tanggal: true,
               status_jadwal: true,
               jenis_pertemuan: {
                  select: {
                     nama: true,
                     termasuk_ujian: true,
                  },
               },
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
               ruang_kuliah: {
                  select: {
                     kode: true,
                     nama: true,
                  },
               },
               kelas_kuliah_dosen_pengajar: {
                  select: {
                     nama_dosen_pengajar: true,
                  },
               },
            },
         },
      },
   });
};

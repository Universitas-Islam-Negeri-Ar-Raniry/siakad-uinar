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

export const getPeriodeAktifRepository = async (prisma: PrismaClient) => {
   return await prisma.periode.findFirst({
      where: {
         status: "AKTIF",
      },
      orderBy: {
         id_periode: "desc",
      },
      select: {
         id_periode: true,
      },
   });
};

export const getOptionsRepository = async (prisma: PrismaClient, id_riwayat_pendidikan: string) => {
   return await prisma.krs.findMany({
      where: {
         id_riwayat_pendidikan,
      },
      orderBy: {
         id_periode: "desc",
      },
      select: {
         id_periode: true,
         periode: {
            select: {
               nama: true,
               status: true,
            },
         },
      },
   });
};

export const getJadwalSemesterRepository = async (
   prisma: PrismaClient,
   filter: {
      id_riwayat_pendidikan: string;
      id_periode: number;
   },
) => {
   return await prisma.kelas_kuliah.findMany({
      where: {
         id_periode: filter.id_periode,
         krs_detail: {
            some: {
               krs: {
                  id_riwayat_pendidikan: filter.id_riwayat_pendidikan,
               },
            },
         },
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
               nip_dosen_pengajar: true,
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
                     nip_dosen_pengajar: true,
                     nama_dosen_pengajar: true,
                  },
               },
            },
         },
      },
   });
};

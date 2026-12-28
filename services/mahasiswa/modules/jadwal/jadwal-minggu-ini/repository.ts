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

export const getJadwalMingguIniRepository = async (
   prisma: PrismaClient,
   filter: {
      id_riwayat_pendidikan: string;
      tanggal_mulai: Date;
      tanggal_selesai: Date;
   },
) => {
   return await prisma.kelas_kuliah_jadwal.findMany({
      where: {
         tanggal: {
            gte: filter.tanggal_mulai,
            lte: filter.tanggal_selesai,
         },
         kelas_kuliah: {
            krs_detail: {
               some: {
                  krs: {
                     id_riwayat_pendidikan: filter.id_riwayat_pendidikan,
                  },
               },
            },
         },
      },
      orderBy: [{ tanggal: "asc" }, { jam_mulai: { waktu: "asc" } }, { sesi: "asc" }],
      select: {
         id: true,
         tanggal: true,
         sesi: true,
         status_jadwal: true,
         rencana_materi: true,
         jenis_pertemuan: {
            select: {
               nama: true,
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
   });
};

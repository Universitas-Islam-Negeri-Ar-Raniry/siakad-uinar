import type { PrismaClient } from "../../../../../generated/prisma/client";

export const getJadwalMingguanRepository = async (
   prisma: PrismaClient,
   filter: {
      nip: string;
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
         // Dosen pengajar pertemuan ini, bukan seluruh pengajar kelas: pada kelas tim, tiap pertemuan punya pengajarnya sendiri.
         kelas_kuliah_dosen_pengajar: {
            nip_dosen_pengajar: filter.nip,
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

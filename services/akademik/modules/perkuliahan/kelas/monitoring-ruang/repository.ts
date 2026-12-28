import { PrismaClient } from "../../../../../../generated/prisma/client";

export const getPeriodeAktifRepository = async (prisma: PrismaClient) => {
   return await prisma.periode.findFirst({
      where: {
         status: "AKTIF",
      },
      select: {
         id_periode: true,
         nama: true,
      },
   });
};

export const getPeriodeSebelumnyaRepository = async (prisma: PrismaClient, id_periode: number) => {
   return await prisma.periode.findFirst({
      where: {
         id_periode: {
            lt: id_periode,
         },
      },
      orderBy: {
         id_periode: "desc",
      },
      select: {
         id_periode: true,
      },
   });
};

export const getJadwalPeriodeRepository = async (prisma: PrismaClient, id_periode: number) => {
   return await prisma.kelas_kuliah_jadwal.findMany({
      where: {
         id_periode,
         id_ruang_kuliah: {
            not: null,
         },
      },
      select: {
         id_ruang_kuliah: true,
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
   });
};

export const getSemuaRuangRepository = async (prisma: PrismaClient) => {
   return await prisma.ruang_kuliah.findMany({
      orderBy: {
         kode: "asc",
      },
      select: {
         id: true,
         kode: true,
         nama: true,
         kapasitas: true,
         fakultas: {
            select: {
               nama: true,
            },
         },
         program_studi: {
            select: {
               nama: true,
            },
         },
      },
   });
};

export const getSlotOperasionalRepository = async (prisma: PrismaClient) => {
   return await prisma.slot_waktu.aggregate({
      _min: {
         waktu: true,
      },
      _max: {
         waktu: true,
      },
   });
};
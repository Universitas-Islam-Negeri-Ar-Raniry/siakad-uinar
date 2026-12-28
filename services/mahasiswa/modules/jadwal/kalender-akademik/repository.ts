import { PrismaClient } from "../../../../../generated/prisma/client";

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

export const getAllRepository = async (prisma: PrismaClient, id_periode: number) => {
   return await prisma.kalender_akademik.findMany({
      where: {
         id_periode,
      },
      orderBy: [{ tanggal_mulai: "asc" }, { tanggal_selesai: "asc" }],
      select: {
         id: true,
         tanggal_mulai: true,
         tanggal_selesai: true,
         keterangan: true,
         kegiatan_akademik: {
            select: {
               nama: true,
            },
         },
         libur_akademik: {
            select: {
               nama: true,
            },
         },
      },
   });
};

export const getOptionsRepository = async (prisma: PrismaClient) => {
   return await prisma.periode.findMany({
      where: {
         kalender_akademik: {
            some: {},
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

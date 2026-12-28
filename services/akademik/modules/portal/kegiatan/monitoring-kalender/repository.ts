import { PrismaClient } from "../../../../../../generated/prisma/client";

const getPeriodeAktifRepository = async (prisma: PrismaClient) => {
   return await prisma.periode.findFirst({
      where: {
         status: "AKTIF",
      },
      select: {
         id_periode: true,
      },
   });
};

export const getAllRepository = async (prisma: PrismaClient) => {
   const periode = await getPeriodeAktifRepository(prisma);

   const id_periode = periode?.id_periode;

   return await prisma.kalender_akademik.findMany({
      orderBy: {
         id: "desc",
      },
      where: {
         id_periode,
      },
      select: {
         id: true,
         tanggal_mulai: true,
         tanggal_selesai: true,
         kegiatan_akademik: {
            select: {
               nama: true,
            },
         },
         keterangan: true,
         libur_akademik: {
            select: {
               nama: true,
            },
         },
         periode: {
            select: {
               nama: true,
            },
         },
      },
   });
};

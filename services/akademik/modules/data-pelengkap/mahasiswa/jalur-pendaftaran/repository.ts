import { PrismaClient } from "../../../../../../generated/prisma/client";
import { tanpaKodeLama } from "../../../../../lib/referensi-lama";
import { JalurPendaftaranPayload } from "../../../../../types/jalur_pendaftaran";

export const getOptionsRepository = async (prisma: PrismaClient) => {
   const [jalur_masuk, jenis_pendaftaran] = await Promise.all([
      prisma.jalur_masuk.findMany({ where: tanpaKodeLama("jalur_masuk") }),
      prisma.jenis_pendaftaran.findMany({ where: tanpaKodeLama("jenis_pendaftaran") }),
   ]);

   return { jalur_masuk, jenis_pendaftaran };
};

export const createRepository = async (prisma: PrismaClient, data: JalurPendaftaranPayload) => {
   return await prisma.jalur_pendaftaran.create({
      data,
   });
};

export const updateRepository = async (prisma: PrismaClient, id: number, data: JalurPendaftaranPayload) => {
   return await prisma.jalur_pendaftaran.update({
      where: { id },
      data,
   });
};

export const deleteRespository = async (prisma: PrismaClient, id: number) => {
   return await prisma.jalur_pendaftaran.delete({
      where: { id },
   });
};

export const getAllRepository = async (prisma: PrismaClient, take: number, skip: number) => {
   const [data, total] = await Promise.all([
      prisma.jalur_pendaftaran.findMany({
         take,
         skip,
         select: {
            id: true,
            nama: true,
            id_jalur_masuk: true,
            id_jenis_pendaftaran: true,
            keterangan: true,
            jalur_masuk: {
               select: { nama: true },
            },
            jenis_pendaftaran: {
               select: { nama: true },
            },
         },
      }),
      prisma.jalur_pendaftaran.count(),
   ]);

   return { data, total };
};

export const getDetailRespository = async (prisma: PrismaClient, id: number) => {
   return await prisma.jalur_pendaftaran.findUnique({
      where: { id },
      select: {
         id: true,
         nama: true,
         id_jalur_masuk: true,
         id_jenis_pendaftaran: true,
         keterangan: true,
      },
   });
};

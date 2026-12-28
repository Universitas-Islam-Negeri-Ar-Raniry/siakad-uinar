import { PrismaClient } from "../../../../../../generated/prisma/client";
import { JenisPertemuanPayload } from "../../../../../types/jenis_pertemuan";

export const getDetailRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.jenis_pertemuan.findUnique({
      where: { id },
      select: {
         id: true,
         nama: true,
         nama_singkat: true,
         jenis: true,
         masuk_persentase_presensi: true,
         termasuk_ujian: true,
      },
   });
};

export const deleteRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.jenis_pertemuan.delete({
      where: { id },
   });
};

export const getAllRepository = async (prisma: PrismaClient, take: number, skip: number) => {
   const [data, total] = await Promise.all([
      prisma.jenis_pertemuan.findMany({
         orderBy: { id: "desc" },
         take,
         skip: take * skip,
         select: {
            id: true,
            nama: true,
            nama_singkat: true,
            jenis: true,
            masuk_persentase_presensi: true,
            termasuk_ujian: true,
         },
      }),
      prisma.jenis_pertemuan.count(),
   ]);

   return { data, total };
};

export const createRepository = async (prisma: PrismaClient, data: JenisPertemuanPayload) => {
   return await prisma.jenis_pertemuan.create({ data });
};

export const updateRepository = async (prisma: PrismaClient, id: string, data: JenisPertemuanPayload) => {
   return await prisma.jenis_pertemuan.update({ where: { id }, data });
};

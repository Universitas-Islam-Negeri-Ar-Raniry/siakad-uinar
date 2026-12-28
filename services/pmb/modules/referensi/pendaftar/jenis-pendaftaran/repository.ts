import { PrismaClient } from "../../../../../../generated/prisma/client";
import { JenisPendaftaranPayload } from "../../../../../types/jenis_pendaftaran";

const selectFields = {
   id: true,
   nama: true,
} as const;

export const getAllRepository = async (
   prisma: PrismaClient,
   filter: {
      take: number;
      skip: number;
   },
) => {
   const queries = {
      data: prisma.jenis_pendaftaran.findMany({
         take: filter.take,
         skip: filter.skip,
         select: selectFields,
         orderBy: { id: "asc" },
      }),
      total: prisma.jenis_pendaftaran.count(),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

export const createRepository = async (prisma: PrismaClient, payload: JenisPendaftaranPayload) => {
   return await prisma.jenis_pendaftaran.create({
      data: payload,
   });
};

export const updateRepository = async (prisma: PrismaClient, id_jenis_pendaftaran: number, payload: JenisPendaftaranPayload) => {
   return await prisma.jenis_pendaftaran.update({
      where: { id: id_jenis_pendaftaran },
      data: payload,
   });
};

export const deleteRepository = async (prisma: PrismaClient, id_jenis_pendaftaran: number) => {
   return await prisma.jenis_pendaftaran.delete({
      where: { id: id_jenis_pendaftaran },
   });
};

export const getDetailRepository = async (prisma: PrismaClient, id_jenis_pendaftaran: number) => {
   return await prisma.jenis_pendaftaran.findUnique({
      where: { id: id_jenis_pendaftaran },
      select: selectFields,
   });
};

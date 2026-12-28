import { PrismaClient } from "../../../../../../generated/prisma/client";
import { DateHelper } from "../../../../helpers/date";
import { JenisSyaratSeleksiPayload } from "../../../../../types/jenis_syarat_seleksi";

const selectFields = {
   id: true,
   kode: true,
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
      data: prisma.jenis_syarat_seleksi.findMany({
         take: filter.take,
         skip: filter.skip,
         select: selectFields,
         orderBy: { kode: "asc" },
      }),
      total: prisma.jenis_syarat_seleksi.count(),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

export const createRepository = async (prisma: PrismaClient, payload: JenisSyaratSeleksiPayload) => {
   return await prisma.jenis_syarat_seleksi.create({
      data: { ...payload, create_at: DateHelper.now() },
   });
};

export const updateRepository = async (prisma: PrismaClient, id_jenis_syarat: string, payload: JenisSyaratSeleksiPayload) => {
   return await prisma.jenis_syarat_seleksi.update({
      where: { id: id_jenis_syarat },
      data: { ...payload, update_at: DateHelper.now() },
   });
};

export const deleteRepository = async (prisma: PrismaClient, id_jenis_syarat: string) => {
   return await prisma.jenis_syarat_seleksi.delete({
      where: { id: id_jenis_syarat },
   });
};

export const getDetailRepository = async (prisma: PrismaClient, id_jenis_syarat: string) => {
   return await prisma.jenis_syarat_seleksi.findUnique({
      where: { id: id_jenis_syarat },
      select: selectFields,
   });
};

import { PrismaClient } from "../../../../../generated/prisma/client";
import { SyaratUnggahAktivitasPayload } from "../../../../types/syarat_unggah_aktivitas";
import { querystring } from "../../../common/schema";
import { DateHelper } from "../../../helpers/date";

const selectFields = {
   id: true,
   id_jenis_aktivitas_mahasiswa: true,
   nama: true,
   jenis_aktivitas_mahasiswa: {
      select: {
         nama: true,
      },
   },
} as const;

export const getAllRepository = async (prisma: PrismaClient, filter: querystring) => {
   const queries = {
      data: prisma.syarat_unggah_aktivitas.findMany({
         take: filter.take,
         skip: filter.skip,
         select: selectFields,
         orderBy: [{ jenis_aktivitas_mahasiswa: { nama: "asc" } }, { nama: "asc" }],
      }),
      total: prisma.syarat_unggah_aktivitas.count(),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

export const createRepository = async (prisma: PrismaClient, payload: SyaratUnggahAktivitasPayload) => {
   return await prisma.syarat_unggah_aktivitas.create({
      data: { ...payload, create_at: DateHelper.now() },
   });
};

export const updateRepository = async (prisma: PrismaClient, id: string, payload: SyaratUnggahAktivitasPayload) => {
   return await prisma.syarat_unggah_aktivitas.update({
      where: { id },
      data: { ...payload, update_at: DateHelper.now() },
   });
};

export const deleteRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.syarat_unggah_aktivitas.delete({
      where: { id },
   });
};

export const getDetailRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.syarat_unggah_aktivitas.findUnique({
      where: { id },
      select: selectFields,
   });
};

export const getFormOptionsRepository = async (prisma: PrismaClient) => {
   const queries = {
      jenis_aktivitas_mahasiswa: prisma.jenis_aktivitas_mahasiswa.findMany({
         where: { untuk_kampus_merdeka: true },
         orderBy: { nama: "asc" },
         select: {
            id: true,
            nama: true,
         },
      }),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

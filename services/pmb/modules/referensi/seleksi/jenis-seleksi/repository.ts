import { PrismaClient } from "../../../../../../generated/prisma/client";
import { DateHelper } from "../../../../helpers/date";
import { JenisSeleksiPayload } from "../../../../../types/jenis_seleksi";

const selectFields = {
   id: true,
   kode: true,
   nama: true,
   kelulusan: true,
   wajib_mengikuti: true,
   menggunakan_ruangan: true,
   bebas_tes: true,
   cbt: true,
   upload_berkas: true,
} as const;

export const getAllRepository = async (
   prisma: PrismaClient,
   filter: {
      take: number;
      skip: number;
   },
) => {
   const queries = {
      data: prisma.jenis_seleksi.findMany({
         take: filter.take,
         skip: filter.skip,
         select: selectFields,
         orderBy: { kode: "asc" },
      }),
      total: prisma.jenis_seleksi.count(),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

export const createRepository = async (prisma: PrismaClient, payload: JenisSeleksiPayload) => {
   return await prisma.jenis_seleksi.create({
      data: { ...payload, create_at: DateHelper.now() },
   });
};

export const updateRepository = async (prisma: PrismaClient, id_jenis_seleksi: string, payload: JenisSeleksiPayload) => {
   return await prisma.jenis_seleksi.update({
      where: { id: id_jenis_seleksi },
      data: { ...payload, update_at: DateHelper.now() },
   });
};

export const deleteRepository = async (prisma: PrismaClient, id_jenis_seleksi: string) => {
   return await prisma.jenis_seleksi.delete({
      where: { id: id_jenis_seleksi },
   });
};

export const getDetailRepository = async (prisma: PrismaClient, id_jenis_seleksi: string) => {
   return await prisma.jenis_seleksi.findUnique({
      where: { id: id_jenis_seleksi },
      select: selectFields,
   });
};

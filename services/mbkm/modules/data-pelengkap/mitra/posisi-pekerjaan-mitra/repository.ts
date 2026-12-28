import { PrismaClient } from "../../../../../../generated/prisma/client";
import { PosisiPekerjaanMitraPayload } from "../../../../../types/posisi_pekerjaan_mitra";
import { querystring } from "../../../../common/schema";
import { DateHelper } from "../../../../helpers/date";

const selectFields = {
   id: true,
   aktif: true,
   id_instansi: true,
   id_posisi_pekerjaan: true,
   posisi_pekerjaan: {
      select: {
         id: true,
         nama: true,
      },
   },
   instansi: {
      select: {
         id: true,
         nama: true,
      },
   },
};

export const getAllRepository = async (prisma: PrismaClient, filter: querystring) => {
   const queries = {
      data: prisma.posisi_pekerjaan_mitra.findMany({
         take: filter.take,
         skip: filter.skip,
         select: selectFields,
         orderBy: { posisi_pekerjaan: { nama: "asc" } },
      }),
      total: prisma.posisi_pekerjaan_mitra.count(),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

export const createRepository = async (prisma: PrismaClient, payload: PosisiPekerjaanMitraPayload) => {
   return await prisma.posisi_pekerjaan_mitra.create({
      data: { ...payload, create_at: DateHelper.now() },
   });
};

export const updateRepository = async (prisma: PrismaClient, id: string, payload: PosisiPekerjaanMitraPayload) => {
   return await prisma.posisi_pekerjaan_mitra.update({
      where: { id },
      data: { ...payload, update_at: DateHelper.now() },
   });
};

export const deleteRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.posisi_pekerjaan_mitra.delete({
      where: { id },
   });
};

export const getDetailRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.posisi_pekerjaan_mitra.findUnique({
      where: { id },
      select: selectFields,
   });
};

export const getFormOptionsRepository = async (prisma: PrismaClient) => {
   const queries = {
      instansi: prisma.instansi.findMany({
         orderBy: { nama: "asc" },
         select: {
            id: true,
            nama: true,
         },
      }),
      posisi_pekerjaan: prisma.posisi_pekerjaan.findMany({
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

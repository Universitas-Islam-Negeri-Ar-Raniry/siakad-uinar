import { PrismaClient } from "../../../../../../generated/prisma/client";
import { AturanSemesterPendekPayload } from "../../../../../types/aturan_semester_pendek";
import { PeriodePayload } from "../../../../../types/periode";
import { DateHelper } from "../../../../common/date";
import { querystring } from "../../../../common/querystring";

export const getAllRepository = async (prisma: PrismaClient, filter: querystring) => {
   const queries = {
      data: prisma.aturan_semester_pendek.findMany({
         take: filter.take,
         skip: filter.skip,
         orderBy: { id_periode: "desc" },
         select: {
            id_periode: true,
            tanggal_awal_penawaran: true,
            tanggal_akhir_penawaran: true,
            minimal_jumlah_pendaftar: true,
            status: true,
            periode: {
               select: {
                  nama: true,
                  tanggal_awal_kuliah: true,
                  tanggal_akhir_kuliah: true,
               },
            },
         },
      }),
      total: prisma.aturan_semester_pendek.count(),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

export const getFormOptionsRepository = async (prisma: PrismaClient) => {
   const queries = {
      periode: prisma.periode
         .findMany({
            orderBy: { id_periode: "desc" },
            select: {
               id_periode: true,
               nama: true,
            },
         })
         .then((items) => items.filter((e) => String(e.id_periode).endsWith("1"))),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

export const upsertPeriodeRepository = async (prisma: PrismaClient, payload: PeriodePayload) => {
   return await prisma.periode.upsert({
      where: { id_periode: payload.id_periode },
      update: { ...payload, update_at: DateHelper.now() },
      create: { ...payload, create_at: DateHelper.now() },
      select: {
         id_periode: true,
      },
   });
};

export const createAturanSemesterPendekRepository = async (prisma: PrismaClient, payload: AturanSemesterPendekPayload) => {
   await Promise.all([
      prisma.aturan_semester_pendek.create({
         data: { ...payload, create_at: DateHelper.now() },
      }),
      prisma.aturan_semester_pendek.updateMany({
         where: {
            id_periode: {
               not: Number(payload?.id_periode),
            },
         },
         data: {
            status: "TIDAK_AKTIF",
            update_at: DateHelper.now(),
         },
      }),
   ]);
};

export const updateAturanSemesterPendekRepository = async (
   prisma: PrismaClient,
   id_periode: number,
   payload: AturanSemesterPendekPayload,
) => {
   return await prisma.aturan_semester_pendek.update({
      where: { id_periode },
      data: { ...payload, update_at: DateHelper.now() },
   });
};

export const deleteAturanSemesterPendekRepository = async (prisma: PrismaClient, id_periode: number) => {
   return await prisma.aturan_semester_pendek.delete({
      where: { id_periode },
   });
};

export const getDetailRepository = async (prisma: PrismaClient, id_periode: number) => {
   return await prisma.aturan_semester_pendek.findUnique({
      where: { id_periode },
      select: {
         id_periode: true,
         tanggal_awal_penawaran: true,
         tanggal_akhir_penawaran: true,
         minimal_jumlah_pendaftar: true,
         status: true,
         periode: {
            select: {
               nama: true,
               tanggal_awal_kuliah: true,
               tanggal_akhir_kuliah: true,
            },
         },
      },
   });
};

import { PrismaClient } from "../../../../../generated/prisma/client";
import { DateHelper } from "../../../common/date";
import { PeriodePayload } from "../../../../types/periode";

export const getAllRepository = async (prisma: any, filter: { take: number; skip: number }) => {
   const [data, total] = await Promise.all([
      prisma.periode.findMany({
         take: filter.take,
         skip: filter.skip,
         orderBy: { id_periode: "desc" },
      }),
      prisma.periode.count(),
   ]);

   return { data, total };
};

export const getDetailRepository = async (prisma: any, id_periode: number) => {
   return await prisma.periode.findUnique({
      where: { id_periode },
      select: {
         id_periode: true,
         nama: true,
         status: true,
         tanggal_awal_kuliah: true,
         tanggal_akhir_kuliah: true,
         tanggal_awal_uts: true,
         tanggal_akhir_uts: true,
      },
   });
};

export const checkConstraintRepository = async (prisma: any, id_periode: number) => {
   return await prisma.periode.count({
      where: { id_periode },
   });
};

export const createPeriodeRepository = async (prisma: any, data: PeriodePayload) => {
   return await prisma.periode.create({ data });
};

export const updatePeriodeRepository = async (prisma: PrismaClient, id_periode: number, data: PeriodePayload) => {
   await prisma.periode.updateMany({
      where: {
         status: "AKTIF",
         id_periode: { not: Number(id_periode) },
      },
      data: {
         status: "TIDAK_AKTIF",
         update_at: DateHelper.now(),
      },
   });

   return await prisma.periode.update({
      where: { id_periode },
      data,
   });
};

export const deleteRepository = async (prisma: any, id_periode: number) => {
   return await prisma.periode.delete({
      where: { id_periode },
   });
};

export const getOptionsRepository = async (prisma: PrismaClient) => {
   const queries = {
      last_periode: prisma.periode.findFirst({
         orderBy: {
            id_periode: "desc",
         },
         select: {
            id_periode: true,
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

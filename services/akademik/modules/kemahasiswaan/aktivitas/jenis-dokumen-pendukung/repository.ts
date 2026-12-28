import { PrismaClient } from "../../../../../../generated/prisma/client";
import { JenisDokumenPendukungPayload } from "../../../../../types/jenis_dokumen_pendukung";
import { DateHelper } from "../../../../common/date";
import { querystring } from "../../../../common/querystring";

export const getAllRepository = async (prisma: PrismaClient, filter: querystring) => {
   const queries = {
      data: prisma.jenis_dokumen_pendukung.findMany({
         take: filter.take,
         skip: filter.skip,
         select: {
            id: true,
            nama: true,
         },
      }),
      total: prisma.jenis_dokumen_pendukung.count(),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

export const createRepository = async (prisma: PrismaClient, payload: JenisDokumenPendukungPayload) => {
   return await prisma.jenis_dokumen_pendukung.create({
      data: { ...payload, create_at: DateHelper.now() },
   });
};

export const updateRepository = async (prisma: PrismaClient, id: string, payload: JenisDokumenPendukungPayload) => {
   return await prisma.jenis_dokumen_pendukung.update({
      where: { id },
      data: { ...payload, update_at: DateHelper.now() },
   });
};

export const deleteRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.jenis_dokumen_pendukung.delete({
      where: { id },
   });
};

export const getDetailRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.jenis_dokumen_pendukung.findUnique({
      where: { id },
      select: {
         id: true,
         nama: true,
      },
   });
};

import { PrismaClient } from "../../../../../../generated/prisma/client";
import { DateHelper } from "../../../../common/date";
import { SyaratYudisiumPayload } from "../../../../../types/syarat_yudisium";
import { FilterParams } from "./schema";

export const getAllRepository = async (prisma: PrismaClient, filter: FilterParams) => {
   const queries = {
      data: prisma.syarat_yudisium.findMany({
         take: filter.take,
         skip: filter.skip,
         where: {
            ...(filter.search && {
               OR: [
                  {
                     nama: {
                        contains: filter.search,
                        mode: "insensitive",
                     },
                  },
               ],
            }),
         },
         select: {
            id: true,
            nama: true,
            keterangan: true,
            aktif: true,
         },
      }),
      total: prisma.syarat_yudisium.count({
         where: {
            ...(filter.search && {
               OR: [
                  {
                     nama: {
                        contains: filter.search,
                        mode: "insensitive",
                     },
                  },
               ],
            }),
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

export const getDetailRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.syarat_yudisium.findUnique({
      where: {
         id,
      },
      select: {
         id: true,
         nama: true,
         keterangan: true,
         aktif: true,
      },
   });
};

export const createRepository = async (prisma: PrismaClient, payload: SyaratYudisiumPayload) => {
   return await prisma.syarat_yudisium.create({
      data: { ...payload, create_at: DateHelper.now() },
   });
};

export const updateRepository = async (prisma: PrismaClient, id: string, payload: SyaratYudisiumPayload) => {
   return await prisma.syarat_yudisium.update({
      where: { id },
      data: { ...payload, update_at: DateHelper.now() },
   });
};

export const deleteRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.syarat_yudisium.delete({
      where: { id },
   });
};

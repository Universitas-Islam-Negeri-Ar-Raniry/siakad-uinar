import { PrismaClient } from "../../../../../../generated/prisma/client";
import { PeriodeWisudaPayload } from "../../../../../types/periode_wisuda";
import { DateHelper } from "../../../../common/date";
import { querystring } from "../../../../common/querystring";

export const getAllRepository = async (prisma: PrismaClient, filter: querystring) => {
   const queries = {
      data: prisma.periode_wisuda.findMany({
         take: filter.take,
         skip: filter.skip,
         select: {
            id: true,
            nama: true,
            periode: {
               select: {
                  nama: true,
               },
            },
         },
      }),
      total: prisma.periode_wisuda.count(),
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
         .then((items) => items.filter((item) => !String(item.id_periode).endsWith("3"))),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

export const createRepository = async (prisma: PrismaClient, payload: PeriodeWisudaPayload) => {
   return await prisma.periode_wisuda.create({
      data: { ...payload, create_at: DateHelper.now() },
   });
};

export const updateRepository = async (prisma: PrismaClient, id: string, payload: PeriodeWisudaPayload) => {
   return await prisma.periode_wisuda.update({
      where: { id },
      data: { ...payload, update_at: DateHelper.now() },
   });
};

export const deleteRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.periode_wisuda.delete({
      where: { id },
   });
};

export const getDetailRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.periode_wisuda.findUnique({
      where: { id },
      select: {
         id: true,
         nama: true,
         id_periode: true,
      },
   });
};

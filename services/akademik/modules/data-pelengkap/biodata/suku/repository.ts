import { PrismaClient } from "../../../../../../generated/prisma/client";
import { SukuPayload } from "../../../../../types/suku";

export const getAllRepository = async (prisma: PrismaClient, take: number, skip: number) => {
   const queries = {
      data: prisma.suku.findMany({
         orderBy: {
            nama: "asc",
         },
         take,
         skip,
         select: {
            id: true,
            nama: true,
         },
      }),
      total: prisma.suku.count(),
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
   return await prisma.suku.findUnique({
      where: { id },
      select: {
         id: true,
         nama: true,
      },
   });
};

export const createRepository = async (prisma: PrismaClient, payload: SukuPayload) => {
   return await prisma.suku.create({
      data: payload,
   });
};

export const updateRepository = async (prisma: PrismaClient, id: string, payload: SukuPayload) => {
   return await prisma.suku.update({
      where: { id },
      data: payload,
   });
};

export const deleteRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.suku.delete({
      where: { id },
   });
};

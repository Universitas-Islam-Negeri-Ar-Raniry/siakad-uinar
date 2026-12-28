import { PrismaClient } from "../../../../../../generated/prisma/client";
import { JasAlmamaterPayload } from "../../../../../types/jas_almamater";

export const getAllRepository = async (prisma: PrismaClient, take: number, skip: number) => {
   const queries = {
      data: prisma.jas_almamater.findMany({
         take,
         skip,
         orderBy: {
            kode: "asc",
         },
         select: {
            id: true,
            kode: true,
            nama: true,
         },
      }),
      total: prisma.jas_almamater.count(),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

export const getDetailRepository = async (prisma: PrismaClient, id: number) => {
   return await prisma.jas_almamater.findUnique({
      where: { id },
   });
};

export const createRepository = async (prisma: PrismaClient, payload: JasAlmamaterPayload) => {
   return await prisma.jas_almamater.create({
      data: payload,
   });
};

export const updateRepository = async (prisma: PrismaClient, id: number, payload: JasAlmamaterPayload) => {
   return await prisma.jas_almamater.update({
      where: { id },
      data: payload,
   });
};

export const deleteRepository = async (prisma: PrismaClient, id: number) => {
   return await prisma.jas_almamater.delete({
      where: { id },
   });
};

export const uniqueJasAlmamater = async (prisma: PrismaClient, kode: string) => {
   return await prisma.jas_almamater.count({
      where: {
         kode: {
            equals: kode,
            mode: "insensitive",
         },
      },
   });
};

export const uniqueJasAlmamaterUpdate = async (prisma: PrismaClient, kode: string, id: number) => {
   return await prisma.jas_almamater.count({
      where: {
         id: { not: id },
         kode: {
            equals: kode,
            mode: "insensitive",
         },
      },
   });
};

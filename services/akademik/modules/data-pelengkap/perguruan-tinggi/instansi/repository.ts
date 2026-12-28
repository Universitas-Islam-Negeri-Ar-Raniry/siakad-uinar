import { PrismaClient } from "../../../../../../generated/prisma/client";
import { InstansiPayload } from "../../../../../types/instansi";

export const getAllRepository = async (prisma: PrismaClient, take: number, skip: number) => {
   const [data, total] = await Promise.all([
      prisma.instansi.findMany({
         take,
         skip,
         select: {
            id: true,
            nama: true,
            alamat: true,
            telepon: true,
         },
      }),
      prisma.instansi.count(),
   ]);

   return { data, total };
};

export const createRepository = async (prisma: PrismaClient, payload: InstansiPayload) => {
   return await prisma.instansi.create({
      data: payload,
   });
};

export const updateRepository = async (prisma: PrismaClient, id: number, payload: InstansiPayload) => {
   return await prisma.instansi.update({
      where: { id },
      data: payload,
   });
};

export const deleteRepository = async (prisma: PrismaClient, id: number) => {
   return await prisma.instansi.delete({
      where: { id },
   });
};

export const getDetailRepository = async (prisma: PrismaClient, id: number) => {
   return await prisma.instansi.findUnique({
      where: { id },
      select: {
         id: true,
         nama: true,
         alamat: true,
         telepon: true,
      },
   });
};

import { PrismaClient } from "../../../../../../generated/prisma/client";
import { BidangIlmuPayload } from "../../../../../types/bidang_ilmu";

export const getAllRepository = async (prisma: PrismaClient, take: number, skip: number) => {
   const [total, data] = await Promise.all([
      prisma.bidang_ilmu.count(),
      prisma.bidang_ilmu.findMany({
         take,
         skip,
         select: {
            id: true,
            kode: true,
            nama: true,
         },
      }),
   ]);

   return { total, data };
};

export const getDetailRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.bidang_ilmu.findUnique({
      where: { id },
      select: {
         id: true,
         kode: true,
         nama: true,
      },
   });
};

export const createRepository = async (prisma: PrismaClient, payload: BidangIlmuPayload) => {
   return await prisma.bidang_ilmu.create({
      data: payload,
   });
};

export const updateRepository = async (prisma: PrismaClient, id: string, payload: BidangIlmuPayload) => {
   return await prisma.bidang_ilmu.update({
      where: { id },
      data: payload,
   });
};

export const deleteRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.bidang_ilmu.delete({
      where: { id },
   });
};

export const bidangIlmuUnique = async (prisma: PrismaClient, kode: string) => {
   return await prisma.bidang_ilmu.count({
      where: {
         kode: {
            equals: kode,
            mode: "insensitive",
         },
      },
   });
};

export const bidangIlmuUniqueUpdate = async (prisma: PrismaClient, kode: string, id: string) => {
   return await prisma.bidang_ilmu.count({
      where: {
         id: { not: id },
         kode: {
            equals: kode,
            mode: "insensitive",
         },
      },
   });
};

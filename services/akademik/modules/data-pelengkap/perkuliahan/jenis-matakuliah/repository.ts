import { PrismaClient } from "../../../../../../generated/prisma/client";

export const getAllRepository = async (prisma: PrismaClient, take: number, skip: number) => {
   const [data, total] = await Promise.all([
      prisma.jenis_matakuliah.findMany({
         take,
         skip: take * skip,
      }),
      prisma.jenis_matakuliah.count(),
   ]);

   return { data, total };
};

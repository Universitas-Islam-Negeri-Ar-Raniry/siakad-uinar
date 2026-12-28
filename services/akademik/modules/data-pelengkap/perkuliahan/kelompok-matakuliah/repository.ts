import { PrismaClient } from "../../../../../../generated/prisma/client";

export const getAllRepository = async (prisma: PrismaClient, take: number = 25, skip: number = 0) => {
   const [data, total] = await Promise.all([
      prisma.kelompok_matakuliah.findMany({
         take,
         skip: take * skip,
         select: {
            id: true,
            nama: true,
         },
      }),
      prisma.kelompok_matakuliah.count(),
   ]);

   return { data, total };
};

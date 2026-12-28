import { PrismaClient } from "../../../../../../generated/prisma/client";

export const getAllRepository = async (prisma: PrismaClient, take: number, skip: number) => {
   const [data, total] = await Promise.all([
      prisma.all_pt.findMany({
         take,
         skip,
      }),
      prisma.all_pt.count(),
   ]);

   return { data, total };
};

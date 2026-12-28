import { PrismaClient } from "../../../../../../generated/prisma/client";

export const getAllRepository = async (prisma: PrismaClient, take: number, skip: number) => {
   const queries = {
      data: prisma.kebutuhan_khusus.findMany({
         take,
         skip,
         orderBy: {
            id: "asc",
         },
         where: {
            id: {
               in: [1, 2, 4, 8, 16, 32, 64, 128, 256, 512, 1024, 2048, 4096, 8192, 16384, 32768],
            },
         },
         select: {
            id: true,
            nama: true,
         },
      }),
      total: prisma.kebutuhan_khusus.count({
         where: {
            id: {
               in: [1, 2, 4, 8, 16, 32, 64, 128, 256, 512, 1024, 2048, 4096, 8192, 16384, 32768],
            },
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

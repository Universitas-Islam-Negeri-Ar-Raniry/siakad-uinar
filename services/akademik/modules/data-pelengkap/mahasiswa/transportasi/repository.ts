import { PrismaClient } from "../../../../../../generated/prisma/client";

export const getAllRepository = async (prisma: PrismaClient, take: number, skip: number) => {
   const queries = {
      data: prisma.alat_transportasi.findMany({
         take,
         skip,
         orderBy: {
            id: "asc",
         },
         select: {
            id: true,
            nama: true,
         },
      }),
      total: prisma.alat_transportasi.count(),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

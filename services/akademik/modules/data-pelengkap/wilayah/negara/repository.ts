import { PrismaClient } from "../../../../../../generated/prisma/client";

export const getAllRepository = async (prisma: PrismaClient, take: number, skip: number) => {
   const queries = {
      data: prisma.negara.findMany({
         take,
         skip,
         orderBy: {
            id: "asc",
         },
      }),
      total: prisma.negara.count(),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

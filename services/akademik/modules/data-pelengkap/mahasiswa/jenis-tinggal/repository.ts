import { PrismaClient } from "../../../../../../generated/prisma/client";

export const getAllRepository = async (prisma: PrismaClient, take: number, skip: number) => {
   const queries = {
      data: prisma.jenis_tinggal.findMany({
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
      total: prisma.jenis_tinggal.count(),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

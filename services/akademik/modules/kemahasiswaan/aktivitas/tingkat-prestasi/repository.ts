import { PrismaClient } from "../../../../../../generated/prisma/client";
import { querystring } from "../../../../common/querystring";

export const getAllRepository = async (prisma: PrismaClient, filter: querystring) => {
   const queries = {
      data: prisma.tingkat_prestasi.findMany({
         take: filter.take,
         skip: filter.skip,
      }),
      total: prisma.tingkat_prestasi.count(),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

import { PrismaClient } from "../../../../../../generated/prisma/client";
import { jenis_aktivitas_mahasiswaWhereInput } from "../../../../../../generated/prisma/models";
import { querystring } from "../../../../common/querystring";

export const getAllRepository = async (prisma: PrismaClient, filter: querystring) => {
   const where: jenis_aktivitas_mahasiswaWhereInput = {
      untuk_kampus_merdeka: false,
   };

   const queries = {
      data: prisma.jenis_aktivitas_mahasiswa.findMany({
         take: filter.take,
         skip: filter.skip,
         where,
         select: {
            id: true,
            nama: true,
         },
      }),
      total: prisma.jenis_aktivitas_mahasiswa.count({ where }),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

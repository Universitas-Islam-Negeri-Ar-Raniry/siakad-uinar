import { PrismaClient } from "../../../../../../generated/prisma/client";

export const getAllRepository = async (prisma: PrismaClient, take: number, skip: number) => {
   const queries = {
      data: prisma.wilayah.findMany({
         take,
         skip,
         orderBy: {
            nama: "asc",
         },
         where: {
            id_level_wilayah: 2,
         },
         select: {
            id: true,
            nama: true,
            wilayah: {
               select: {
                  nama: true,
               },
            },
         },
      }),
      total: prisma.wilayah.count({
         where: {
            id_level_wilayah: 2,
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

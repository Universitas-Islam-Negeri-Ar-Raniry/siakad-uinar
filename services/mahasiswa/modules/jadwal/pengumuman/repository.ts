import { PrismaClient } from "../../../../../generated/prisma/client";

export const getAllRepository = async (
   prisma: PrismaClient,
   filter: {
      take: number;
      skip: number;
   },
) => {
   const where = { aktif: "IYA" as const };

   const queries = {
      data: prisma.pengumuman.findMany({
         where,
         take: filter.take,
         skip: filter.skip,
         orderBy: [{ prioritas: "asc" }, { id: "desc" }],
         select: {
            id: true,
            judul: true,
            create_at: true,
            prioritas: true,
            fakultas: {
               select: {
                  nama: true,
               },
            },
            program_studi: {
               select: {
                  nama: true,
                  tingkat_pend: {
                     select: {
                        jenjang: true,
                     },
                  },
               },
            },
         },
      }),
      total: prisma.pengumuman.count({ where }),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

export const getDetailRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.pengumuman.findFirst({
      where: {
         id,
         aktif: "IYA",
      },
      select: {
         id: true,
         judul: true,
         pengumuman: true,
         link_file: true,
         prioritas: true,
         create_at: true,
         update_at: true,
         fakultas: {
            select: {
               nama: true,
            },
         },
         program_studi: {
            select: {
               nama: true,
               tingkat_pend: {
                  select: {
                     jenjang: true,
                  },
               },
            },
         },
      },
   });
};

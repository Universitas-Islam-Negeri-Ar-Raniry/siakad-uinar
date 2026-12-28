import { Prisma, PrismaClient } from "../../../../../../generated/prisma/client";

const selectFields = {
   id: true,
   jenjang: true,
   keterangan: true,
   tingkat_pend_jenjang_pend: {
      orderBy: { id_jenjang_pend: "asc" },
      select: {
         jenjang_pend: {
            select: { id: true, nama: true },
         },
      },
   },
} as const satisfies Prisma.tingkat_pendSelect;

/** Pencarian berdasarkan jenjang/keterangan tingkat studi atau nama jenjang pendidikan asal (tidak peka huruf besar/kecil). */
const buildWhere = (search?: string): Prisma.tingkat_pendWhereInput => {
   if (!search) return {};

   return {
      OR: [
         { jenjang: { contains: search, mode: "insensitive" } },
         { keterangan: { contains: search, mode: "insensitive" } },
         { tingkat_pend_jenjang_pend: { some: { jenjang_pend: { nama: { contains: search, mode: "insensitive" } } } } },
      ],
   };
};

export const getAllRepository = async (
   prisma: PrismaClient,
   filter: {
      take: number;
      skip: number;
      search?: string;
   },
) => {
   const where = buildWhere(filter.search);

   const queries = {
      data: prisma.tingkat_pend.findMany({
         take: filter.take,
         skip: filter.skip,
         where,
         select: selectFields,
         orderBy: { jenjang: "asc" },
      }),
      total: prisma.tingkat_pend.count({ where }),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

export const getDetailRepository = async (prisma: PrismaClient, id_tingkat_pend: string) => {
   return await prisma.tingkat_pend.findUnique({
      where: { id: id_tingkat_pend },
      select: selectFields,
   });
};

export const isTingkatPendAdaRepository = async (prisma: PrismaClient, id_tingkat_pend: string) => {
   const total = await prisma.tingkat_pend.count({ where: { id: id_tingkat_pend } });
   return total > 0;
};

export const countJenjangPendRepository = async (prisma: PrismaClient, id_jenjang_pend: number[]) => {
   return await prisma.jenjang_pend.count({ where: { id: { in: id_jenjang_pend } } });
};

/** Mengganti seluruh jenjang asal yang diterima suatu tingkat studi dalam satu transaksi. */
export const replaceRepository = async (prisma: PrismaClient, id_tingkat_pend: string, id_jenjang_pend: number[]) => {
   return await prisma.$transaction([
      prisma.tingkat_pend_jenjang_pend.deleteMany({ where: { id_tingkat_pend } }),
      prisma.tingkat_pend_jenjang_pend.createMany({
         data: id_jenjang_pend.map((id) => ({ id_tingkat_pend, id_jenjang_pend: id })),
      }),
   ]);
};

export const getFormOptionsRepository = async (prisma: PrismaClient) => {
   const jenjang_pend = await prisma.jenjang_pend.findMany({
      orderBy: { id: "asc" },
      select: { id: true, nama: true },
   });

   return { jenjang_pend };
};

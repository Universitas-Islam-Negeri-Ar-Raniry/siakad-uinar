import { Prisma, PrismaClient } from "../../../../../../generated/prisma/client";
import { DateHelper } from "../../../../helpers/date";
import { KomposisiSeleksiPayload } from "../../../../../types/komposisi_seleksi";

const selectFields = {
   id: true,
   kode: true,
   nama: true,
} as const;

/** Pencarian berdasarkan kode atau nama (tidak peka huruf besar/kecil). */
const buildWhere = (search?: string): Prisma.komposisi_seleksiWhereInput => {
   if (!search) return {};

   return {
      OR: [{ kode: { contains: search, mode: "insensitive" } }, { nama: { contains: search, mode: "insensitive" } }],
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
      data: prisma.komposisi_seleksi.findMany({
         where,
         take: filter.take,
         skip: filter.skip,
         select: selectFields,
         orderBy: { kode: "asc" },
      }),
      total: prisma.komposisi_seleksi.count({ where }),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

export const createRepository = async (prisma: PrismaClient, payload: KomposisiSeleksiPayload) => {
   return await prisma.komposisi_seleksi.create({
      data: { ...payload, create_at: DateHelper.now() },
   });
};

export const updateRepository = async (prisma: PrismaClient, id_komposisi_seleksi: string, payload: KomposisiSeleksiPayload) => {
   return await prisma.komposisi_seleksi.update({
      where: { id: id_komposisi_seleksi },
      data: { ...payload, update_at: DateHelper.now() },
   });
};

export const deleteRepository = async (prisma: PrismaClient, id_komposisi_seleksi: string) => {
   return await prisma.komposisi_seleksi.delete({
      where: { id: id_komposisi_seleksi },
   });
};

export const getDetailRepository = async (prisma: PrismaClient, id_komposisi_seleksi: string) => {
   return await prisma.komposisi_seleksi.findUnique({
      where: { id: id_komposisi_seleksi },
      select: selectFields,
   });
};

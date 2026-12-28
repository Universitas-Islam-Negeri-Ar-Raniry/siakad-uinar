import { Prisma, PrismaClient } from "../../../../../../generated/prisma/client";
import { DateHelper } from "../../../../helpers/date";
import { JasAlmamaterPayload } from "../../../../../types/jas_almamater";

type JasAlmamaterDataPayload = Pick<JasAlmamaterPayload, "kode" | "nama" | "user_modified">;

const selectFields = {
   id: true,
   kode: true,
   nama: true,
} as const;

/** Pencarian berdasarkan kode atau nama jas almamater (tidak peka huruf besar/kecil). */
const buildWhere = (search?: string): Prisma.jas_almamaterWhereInput => {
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
      data: prisma.jas_almamater.findMany({
         take: filter.take,
         skip: filter.skip,
         where,
         select: selectFields,
         orderBy: { kode: "asc" },
      }),
      total: prisma.jas_almamater.count({ where }),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

export const createRepository = async (prisma: PrismaClient, payload: JasAlmamaterDataPayload) => {
   return await prisma.jas_almamater.create({
      data: { ...payload, create_at: DateHelper.now() },
   });
};

/** Mengembalikan jumlah baris yang diubah (0 jika id tidak ditemukan). */
export const updateRepository = async (prisma: PrismaClient, id_jas_almamater: number, payload: JasAlmamaterDataPayload) => {
   const { count } = await prisma.jas_almamater.updateMany({
      where: { id: id_jas_almamater },
      data: { ...payload, update_at: DateHelper.now() },
   });

   return count;
};

/** Mengembalikan jumlah baris yang dihapus (0 jika id tidak ditemukan). */
export const deleteRepository = async (prisma: PrismaClient, id_jas_almamater: number) => {
   const { count } = await prisma.jas_almamater.deleteMany({
      where: { id: id_jas_almamater },
   });

   return count;
};

export const getDetailRepository = async (prisma: PrismaClient, id_jas_almamater: number) => {
   return await prisma.jas_almamater.findUnique({
      where: { id: id_jas_almamater },
      select: selectFields,
   });
};

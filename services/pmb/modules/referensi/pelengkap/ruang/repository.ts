import { Prisma, PrismaClient } from "../../../../../../generated/prisma/client";
import { DateHelper } from "../../../../helpers/date";
import { RuangKuliahPayload } from "../../../../../types/ruang_kuliah";

type RuangKuliahDataPayload = Omit<RuangKuliahPayload, "create_at" | "update_at">;

const selectFields = {
   id: true,
   kode: true,
   nama: true,
   id_fakultas: true,
   id_program_studi: true,
   kapasitas: true,
   keterangan: true,
   fakultas: {
      select: { id: true, nama: true },
   },
   program_studi: {
      select: {
         id: true,
         nama: true,
         tingkat_pend: {
            select: { jenjang: true },
         },
      },
   },
} as const;

/** Pencarian berdasarkan kode atau nama ruang kuliah (tidak peka huruf besar/kecil). */
const buildWhere = (search?: string): Prisma.ruang_kuliahWhereInput => {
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
      data: prisma.ruang_kuliah.findMany({
         take: filter.take,
         skip: filter.skip,
         where,
         select: selectFields,
         orderBy: { kode: "asc" },
      }),
      total: prisma.ruang_kuliah.count({ where }),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

export const createRepository = async (prisma: PrismaClient, payload: RuangKuliahDataPayload) => {
   return await prisma.ruang_kuliah.create({
      data: { ...payload, create_at: DateHelper.now() },
   });
};

/** Mengembalikan jumlah baris yang diubah (0 jika id tidak ditemukan). */
export const updateRepository = async (prisma: PrismaClient, id_ruang: string, payload: RuangKuliahDataPayload) => {
   const { count } = await prisma.ruang_kuliah.updateMany({
      where: { id: id_ruang },
      data: { ...payload, update_at: DateHelper.now() },
   });

   return count;
};

/** Mengembalikan jumlah baris yang dihapus (0 jika id tidak ditemukan). */
export const deleteRepository = async (prisma: PrismaClient, id_ruang: string) => {
   const { count } = await prisma.ruang_kuliah.deleteMany({
      where: { id: id_ruang },
   });

   return count;
};

export const getDetailRepository = async (prisma: PrismaClient, id_ruang: string) => {
   return await prisma.ruang_kuliah.findUnique({
      where: { id: id_ruang },
      select: selectFields,
   });
};

export const getFormOptionsRepository = async (prisma: PrismaClient) => {
   const [fakultas, program_studi] = await Promise.all([
      prisma.fakultas.findMany({
         orderBy: { nama: "asc" },
         select: { id: true, nama: true },
      }),
      prisma.program_studi.findMany({
         orderBy: { nama: "asc" },
         select: {
            id: true,
            nama: true,
            id_fakultas: true,
            tingkat_pend: {
               select: { jenjang: true },
            },
         },
      }),
   ]);

   return { fakultas, program_studi };
};

import { Prisma, PrismaClient } from "../../../../../../generated/prisma/client";
import { DateHelper } from "../../../../helpers/date";
import { KuesionerPmbPayload } from "../../../../../types/kuesioner_pmb";
import { PilihanJawabanKuesionerPmbPayload } from "../../../../../types/pilihan_jawaban_kuesioner_pmb";

type KuesionerPmbDataPayload = Omit<KuesionerPmbPayload, "create_at" | "update_at">;

const selectFields = {
   id: true,
   kode: true,
   pertanyaan: true,
   jenis_pertanyaan: true,
   poin_pertanyaan: true,
   poin_jawaban: true,
   wajib: true,
} as const;

/** Pencarian berdasarkan kode atau isi pertanyaan (tidak peka huruf besar/kecil). */
const buildWhere = (search?: string): Prisma.kuesioner_pmbWhereInput => {
   if (!search) return {};

   return {
      OR: [{ kode: { contains: search, mode: "insensitive" } }, { pertanyaan: { contains: search, mode: "insensitive" } }],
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
      data: prisma.kuesioner_pmb.findMany({
         take: filter.take,
         skip: filter.skip,
         where,
         select: selectFields,
         orderBy: { kode: "asc" },
      }),
      total: prisma.kuesioner_pmb.count({ where }),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

export const createRepository = async (prisma: PrismaClient, payload: KuesionerPmbDataPayload) => {
   return await prisma.kuesioner_pmb.create({
      data: { ...payload, create_at: DateHelper.now() },
   });
};

/** Mengembalikan jumlah baris yang diubah (0 jika id tidak ditemukan). */
export const updateRepository = async (prisma: PrismaClient, id_pertanyaan_kuesioner: string, payload: KuesionerPmbDataPayload) => {
   const { count } = await prisma.kuesioner_pmb.updateMany({
      where: { id: id_pertanyaan_kuesioner },
      data: { ...payload, update_at: DateHelper.now() },
   });

   return count;
};

/** Mengembalikan jumlah baris yang dihapus (0 jika id tidak ditemukan). */
export const deleteRepository = async (prisma: PrismaClient, id_pertanyaan_kuesioner: string) => {
   const { count } = await prisma.kuesioner_pmb.deleteMany({
      where: { id: id_pertanyaan_kuesioner },
   });

   return count;
};

export const getDetailRepository = async (prisma: PrismaClient, id_pertanyaan_kuesioner: string) => {
   return await prisma.kuesioner_pmb.findUnique({
      where: { id: id_pertanyaan_kuesioner },
      select: selectFields,
   });
};

/*
|--------------------------------------------------------------------------
| PILIHAN JAWABAN
|--------------------------------------------------------------------------
*/

type PilihanJawabanDataPayload = Omit<PilihanJawabanKuesionerPmbPayload, "create_at" | "update_at">;

const selectPilihanJawaban = {
   id: true,
   id_kuesioner_pmb: true,
   kode: true,
   nama: true,
   poin: true,
} as const;

/** Jenis pertanyaan induk, untuk memastikan pertanyaan memang menerima pilihan jawaban. */
export const getJenisPertanyaanRepository = async (prisma: PrismaClient, id_pertanyaan_kuesioner: string) => {
   return await prisma.kuesioner_pmb.findUnique({
      where: { id: id_pertanyaan_kuesioner },
      select: { jenis_pertanyaan: true },
   });
};

export const countPilihanJawabanRepository = async (prisma: PrismaClient, id_pertanyaan_kuesioner: string) => {
   return await prisma.pilihan_jawaban_kuesioner_pmb.count({
      where: { id_kuesioner_pmb: id_pertanyaan_kuesioner },
   });
};

export const getAllPilihanJawabanRepository = async (prisma: PrismaClient, id_pertanyaan_kuesioner: string) => {
   return await prisma.pilihan_jawaban_kuesioner_pmb.findMany({
      where: { id_kuesioner_pmb: id_pertanyaan_kuesioner },
      select: selectPilihanJawaban,
      orderBy: { kode: "asc" },
   });
};

export const createPilihanJawabanRepository = async (prisma: PrismaClient, payload: PilihanJawabanDataPayload) => {
   return await prisma.pilihan_jawaban_kuesioner_pmb.create({
      data: { ...payload, create_at: DateHelper.now() },
   });
};

/** Mengembalikan jumlah baris yang diubah (0 jika id tidak ditemukan). */
export const updatePilihanJawabanRepository = async (
   prisma: PrismaClient,
   id_pilihan_jawaban: string,
   payload: PilihanJawabanDataPayload,
) => {
   const { count } = await prisma.pilihan_jawaban_kuesioner_pmb.updateMany({
      where: { id: id_pilihan_jawaban },
      data: { ...payload, update_at: DateHelper.now() },
   });

   return count;
};

/** Mengembalikan jumlah baris yang dihapus (0 jika id tidak ditemukan). */
export const deletePilihanJawabanRepository = async (prisma: PrismaClient, id_pilihan_jawaban: string) => {
   const { count } = await prisma.pilihan_jawaban_kuesioner_pmb.deleteMany({
      where: { id: id_pilihan_jawaban },
   });

   return count;
};

export const getDetailPilihanJawabanRepository = async (prisma: PrismaClient, id_pilihan_jawaban: string) => {
   return await prisma.pilihan_jawaban_kuesioner_pmb.findUnique({
      where: { id: id_pilihan_jawaban },
      select: selectPilihanJawaban,
   });
};

import { Prisma, PrismaClient } from "../../../../../../generated/prisma/client";
import { DateHelper } from "../../../../helpers/date";
import { SekolahPayload } from "../../../../../types/sekolah";

type SekolahDataPayload = Omit<SekolahPayload, "create_at" | "update_at">;

/** Kecamatan beserta induknya (kabupaten/kota dan provinsi) untuk label wilayah. */
const selectWilayah = {
   id: true,
   nama: true,
   wilayah: {
      select: {
         nama: true,
         wilayah: {
            select: { nama: true },
         },
      },
   },
} as const;

const selectFields = {
   id: true,
   npsn: true,
   id_kecamatan: true,
   id_jenis_sekolah: true,
   nama: true,
   alamat: true,
   rt: true,
   rw: true,
   kode_pos: true,
   telepon: true,
   email: true,
   website: true,
   akreditasi: true,
   jenis_sekolah: {
      select: { id: true, nama: true },
   },
   wilayah: {
      select: selectWilayah,
   },
} as const;

/** Pencarian berdasarkan NPSN, nama sekolah, atau nama kecamatan (tidak peka huruf besar/kecil). */
const buildWhere = (search?: string): Prisma.sekolahWhereInput => {
   if (!search) return {};

   return {
      OR: [
         { npsn: { contains: search, mode: "insensitive" } },
         { nama: { contains: search, mode: "insensitive" } },
         { wilayah: { nama: { contains: search, mode: "insensitive" } } },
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
      data: prisma.sekolah.findMany({
         take: filter.take,
         skip: filter.skip,
         where,
         select: selectFields,
         orderBy: { nama: "asc" },
      }),
      total: prisma.sekolah.count({ where }),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

export const createRepository = async (prisma: PrismaClient, payload: SekolahDataPayload) => {
   return await prisma.sekolah.create({
      data: { ...payload, create_at: DateHelper.now() },
   });
};

export const updateRepository = async (prisma: PrismaClient, id_sekolah: string, payload: SekolahDataPayload) => {
   return await prisma.sekolah.update({
      where: { id: id_sekolah },
      data: { ...payload, update_at: DateHelper.now() },
   });
};

export const deleteRepository = async (prisma: PrismaClient, id_sekolah: string) => {
   return await prisma.sekolah.delete({
      where: { id: id_sekolah },
   });
};

export const getDetailRepository = async (prisma: PrismaClient, id_sekolah: string) => {
   return await prisma.sekolah.findUnique({
      where: { id: id_sekolah },
      select: selectFields,
   });
};

export const getFormOptionsRepository = async (prisma: PrismaClient) => {
   const jenis_sekolah = await prisma.jenis_sekolah.findMany({
      orderBy: { nama: "asc" },
      select: { id: true, nama: true },
   });

   return { jenis_sekolah };
};

export const cariKecamatanRepository = async (prisma: PrismaClient, query: string) => {
   return await prisma.wilayah.findMany({
      take: 10,
      where: {
         nama: {
            contains: query,
            mode: "insensitive",
         },
      },
      select: selectWilayah,
      orderBy: { nama: "asc" },
   });
};

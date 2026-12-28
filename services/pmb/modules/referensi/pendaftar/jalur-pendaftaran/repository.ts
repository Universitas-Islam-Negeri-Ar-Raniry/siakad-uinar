import { Prisma, PrismaClient } from "../../../../../../generated/prisma/client";
import { DateHelper } from "../../../../helpers/date";
import { JalurPendaftaranPayload } from "../../../../../types/jalur_pendaftaran";
import { tanpaKodeLama } from "../../../../../lib/referensi-lama";

const selectFields = {
   id: true,
   nama: true,
   id_jalur_masuk: true,
   id_jenis_pendaftaran: true,
   keterangan: true,
   jalur_masuk: {
      select: {
         nama: true,
      },
   },
   jenis_pendaftaran: {
      select: {
         nama: true,
      },
   },
} as const;

/** Pencarian berdasarkan nama/keterangan jalur, jalur masuk, atau jenis pendaftaran (tidak peka huruf besar/kecil). */
const buildWhere = (search?: string): Prisma.jalur_pendaftaranWhereInput => {
   if (!search) return {};

   return {
      OR: [
         { nama: { contains: search, mode: "insensitive" } },
         { keterangan: { contains: search, mode: "insensitive" } },
         { jalur_masuk: { nama: { contains: search, mode: "insensitive" } } },
         { jenis_pendaftaran: { nama: { contains: search, mode: "insensitive" } } },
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
      data: prisma.jalur_pendaftaran.findMany({
         take: filter.take,
         skip: filter.skip,
         where,
         select: selectFields,
         orderBy: [{ jenis_pendaftaran: { nama: "asc" } }, { nama: "asc" }],
      }),
      total: prisma.jalur_pendaftaran.count({ where }),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

export const createRepository = async (prisma: PrismaClient, payload: JalurPendaftaranPayload) => {
   return await prisma.jalur_pendaftaran.create({
      data: { ...payload, create_at: DateHelper.now() },
   });
};

export const updateRepository = async (prisma: PrismaClient, id_jalur_pendaftaran: number, payload: JalurPendaftaranPayload) => {
   return await prisma.jalur_pendaftaran.update({
      where: { id: id_jalur_pendaftaran },
      data: { ...payload, update_at: DateHelper.now() },
   });
};

export const deleteRepository = async (prisma: PrismaClient, id_jalur_pendaftaran: number) => {
   return await prisma.jalur_pendaftaran.delete({
      where: { id: id_jalur_pendaftaran },
   });
};

export const getDetailRepository = async (prisma: PrismaClient, id_jalur_pendaftaran: number) => {
   return await prisma.jalur_pendaftaran.findUnique({
      where: { id: id_jalur_pendaftaran },
      select: selectFields,
   });
};

export const getFormOptionsRepository = async (prisma: PrismaClient) => {
   const queries = {
      jalur_masuk: prisma.jalur_masuk.findMany({
         where: tanpaKodeLama("jalur_masuk"),
         orderBy: { nama: "asc" },
         select: {
            id: true,
            nama: true,
         },
      }),
      jenis_pendaftaran: prisma.jenis_pendaftaran.findMany({
         where: tanpaKodeLama("jenis_pendaftaran"),
         orderBy: { nama: "asc" },
         select: {
            id: true,
            nama: true,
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

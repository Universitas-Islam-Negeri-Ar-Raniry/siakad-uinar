import { PrismaClient } from "../../../../../generated/prisma/client";
import type { Prisma } from "../../../../../generated/prisma/client";
import { querystring } from "../../../common/schema";
import { DateHelper } from "../../../helpers/date";

export type JenisAktivitasUpdateData = {
   nama: string;
   nama_en: string | null;
   deskripsi_kegiatan: string | null;
   user_modified?: string;
};

const selectFields = {
   id: true,
   nama: true,
   nama_en: true,
   deskripsi_kegiatan: true,
   untuk_kampus_merdeka: true,
} as const;

const buildWhere = (search?: string): Prisma.jenis_aktivitas_mahasiswaWhereInput => {
   const keyword = search?.trim();
   if (!keyword) return { untuk_kampus_merdeka: true };

   return {
      untuk_kampus_merdeka: true,
      OR: [
         { nama: { contains: keyword, mode: "insensitive" } },
         { nama_en: { contains: keyword, mode: "insensitive" } },
         { deskripsi_kegiatan: { contains: keyword, mode: "insensitive" } },
      ],
   };
};

export const getAllRepository = async (prisma: PrismaClient, filter: querystring) => {
   const where = buildWhere(filter.search);

   const queries = {
      data: prisma.jenis_aktivitas_mahasiswa.findMany({
         where,
         take: filter.take,
         skip: filter.skip,
         select: selectFields,
         orderBy: { nama: "asc" },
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

export const updateRepository = async (prisma: PrismaClient, id: number, payload: JenisAktivitasUpdateData) => {
   return await prisma.jenis_aktivitas_mahasiswa.update({
      where: { id, untuk_kampus_merdeka: true },
      data: { ...payload, update_at: DateHelper.now() },
   });
};

export const getDetailRepository = async (prisma: PrismaClient, id: number) => {
   return await prisma.jenis_aktivitas_mahasiswa.findFirst({
      where: { id, untuk_kampus_merdeka: true },
      select: selectFields,
   });
};

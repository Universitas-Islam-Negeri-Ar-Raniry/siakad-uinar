import { Prisma, PrismaClient } from "../../../../../../generated/prisma/client";
import { DateHelper } from "../../../../helpers/date";
import { JenisInstitusiPayload } from "../../../../../types/jenis_institusi";

type JenisInstitusiDataPayload = Pick<JenisInstitusiPayload, "nama" | "id_jenjang_pend" | "user_modified">;

const selectFields = {
   id: true,
   nama: true,
   id_jenjang_pend: true,
   jenjang_pend: {
      select: { id: true, nama: true },
   },
} as const;

/** Pencarian berdasarkan nama jenis institusi atau nama jenjang pendidikan (tidak peka huruf besar/kecil). */
const buildWhere = (search?: string): Prisma.jenis_institusiWhereInput => {
   if (!search) return {};

   return {
      OR: [{ nama: { contains: search, mode: "insensitive" } }, { jenjang_pend: { nama: { contains: search, mode: "insensitive" } } }],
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
      data: prisma.jenis_institusi.findMany({
         take: filter.take,
         skip: filter.skip,
         where,
         select: selectFields,
         orderBy: [{ id_jenjang_pend: "asc" }, { nama: "asc" }],
      }),
      total: prisma.jenis_institusi.count({ where }),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

export const createRepository = async (prisma: PrismaClient, payload: JenisInstitusiDataPayload) => {
   return await prisma.jenis_institusi.create({
      data: { ...payload, create_at: DateHelper.now() },
   });
};

export const updateRepository = async (prisma: PrismaClient, id_jenis_institusi: string, payload: JenisInstitusiDataPayload) => {
   return await prisma.jenis_institusi.update({
      where: { id: id_jenis_institusi },
      data: { ...payload, update_at: DateHelper.now() },
   });
};

export const deleteRepository = async (prisma: PrismaClient, id_jenis_institusi: string) => {
   return await prisma.jenis_institusi.delete({
      where: { id: id_jenis_institusi },
   });
};

export const getDetailRepository = async (prisma: PrismaClient, id_jenis_institusi: string) => {
   return await prisma.jenis_institusi.findUnique({
      where: { id: id_jenis_institusi },
      select: selectFields,
   });
};

export const getFormOptionsRepository = async (prisma: PrismaClient) => {
   // id 0 ("Tidak sekolah") bukan jenjang institusi; payload juga mensyaratkan `id_jenjang_pend` >= 1.
   const jenjang_pend = await prisma.jenjang_pend.findMany({
      where: { id: { gt: 0 } },
      orderBy: { id: "asc" },
      select: { id: true, nama: true },
   });

   return { jenjang_pend };
};

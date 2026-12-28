import { PrismaClient } from "../../../../../../generated/prisma/client";
import type { Prisma } from "../../../../../../generated/prisma/client";
import { KurikulumMbkmPtPayload } from "../../../../../types/kurikulum_mbkm_pt";
import { querystring } from "../../../../common/schema";
import { DateHelper } from "../../../../helpers/date";

const selectFields = {
   id: true,
   id_all_pt: true,
   id_program_studi_asal: true,
   id_tahun_kurikulum_asal: true,
   id_matakuliah_kurikulum: true,
   all_pt: {
      select: {
         id: true,
         kode: true,
         nama: true,
      },
   },
   program_studi: {
      select: {
         id: true,
         nama: true,
         tingkat_pend: { select: { jenjang: true } },
      },
   },
   tahun_kurikulum: {
      select: {
         id: true,
         tahun: true,
         keterangan: true,
      },
   },
   matakuliah_kurikulum: {
      select: {
         id: true,
         semester: true,
         matakuliah: {
            select: {
               id: true,
               kode: true,
               nama: true,
               sks: true,
            },
         },
      },
   },
};

export type KurikulumMbkmPtFilter = querystring & {
   id_all_pt?: string;
   id_program_studi_asal?: string;
   id_tahun_kurikulum_asal?: string;
};

const toOptionalId = (value?: string) => (value ? Number(value) : undefined);

const buildWhere = (filter: KurikulumMbkmPtFilter): Prisma.kurikulum_mbkm_ptWhereInput => {
   const keyword = filter.search?.trim();
   const id_program_studi_asal = filter.id_program_studi_asal || undefined;
   const id_tahun_kurikulum_asal = filter.id_tahun_kurikulum_asal || undefined;

   return {
      ...(keyword && {
         OR: [
            { all_pt: { nama: { contains: keyword, mode: "insensitive" } } },
            { matakuliah_kurikulum: { matakuliah: { kode: { contains: keyword, mode: "insensitive" } } } },
            { matakuliah_kurikulum: { matakuliah: { nama: { contains: keyword, mode: "insensitive" } } } },
         ],
      }),
      ...(filter.id_all_pt && { id_all_pt: filter.id_all_pt }),
      ...(id_program_studi_asal && { id_program_studi_asal }),
      ...(id_tahun_kurikulum_asal && { id_tahun_kurikulum_asal }),
   };
};

export const getAllRepository = async (prisma: PrismaClient, filter: KurikulumMbkmPtFilter) => {
   const where = buildWhere(filter);

   const queries = {
      data: prisma.kurikulum_mbkm_pt.findMany({
         where,
         take: filter.take,
         skip: filter.skip,
         select: selectFields,
         orderBy: [{ all_pt: { nama: "asc" } }, { create_at: "desc" }],
      }),
      total: prisma.kurikulum_mbkm_pt.count({ where }),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

export const createRepository = async (prisma: PrismaClient, payload: KurikulumMbkmPtPayload[]) => {
   const create_at = DateHelper.now();

   return await prisma.kurikulum_mbkm_pt.createMany({
      data: payload.map((item) => ({ ...item, create_at })),
   });
};

export const updateRepository = async (prisma: PrismaClient, id: string, payload: KurikulumMbkmPtPayload) => {
   return await prisma.kurikulum_mbkm_pt.update({
      where: { id },
      data: { ...payload, update_at: DateHelper.now() },
   });
};

export const deleteRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.kurikulum_mbkm_pt.delete({
      where: { id },
   });
};

export const getDetailRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.kurikulum_mbkm_pt.findUnique({
      where: { id },
      select: selectFields,
   });
};

export const getFormOptionsRepository = async (prisma: PrismaClient, id_program_studi_asal?: string, id_tahun_kurikulum_asal?: string) => {
   const queries = {
      program_studi: prisma.program_studi.findMany({
         orderBy: { nama: "asc" },
         select: {
            id: true,
            nama: true,
            tingkat_pend: { select: { jenjang: true } },
         },
      }),
      tahun_kurikulum: prisma.tahun_kurikulum.findMany({
         orderBy: { tahun: "desc" },
         select: {
            id: true,
            tahun: true,
            keterangan: true,
         },
      }),
      matakuliah_kurikulum:
         id_program_studi_asal && id_tahun_kurikulum_asal
            ? prisma.matakuliah_kurikulum.findMany({
                 where: { id_program_studi: id_program_studi_asal, kurikulum_prodi: { id_tahun_kurikulum: id_tahun_kurikulum_asal } },
                 orderBy: [{ semester: "asc" }, { matakuliah: { nama: "asc" } }],
                 select: {
                    id: true,
                    semester: true,
                    matakuliah: {
                       select: {
                          id: true,
                          kode: true,
                          nama: true,
                          sks: true,
                       },
                    },
                 },
              })
            : Promise.resolve([]),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

export const cariPerguruanTinggiRepository = async (prisma: PrismaClient, search: string) => {
   return await prisma.all_pt.findMany({
      where: {
         OR: [
            { kode: { contains: search, mode: "insensitive" } },
            { nama: { contains: search, mode: "insensitive" } },
            { nama_singkat: { contains: search, mode: "insensitive" } },
         ],
      },
      select: { id: true, kode: true, nama: true },
      orderBy: { nama: "asc" },
      take: 25,
   });
};

import { PrismaClient } from "../../../../../../generated/prisma/client";
import type { Prisma } from "../../../../../../generated/prisma/client";
import { KurikulumMitraPayload } from "../../../../../types/kurikulum_mitra";
import { querystring } from "../../../../common/schema";
import { DateHelper } from "../../../../helpers/date";

const selectFields = {
   id: true,
   id_instansi: true,
   id_program_studi: true,
   id_posisi_pekerjaan_mitra: true,
   id_tahun_kurikulum: true,
   id_matakuliah_kurikulum: true,
   instansi: {
      select: {
         id: true,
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
   posisi_pekerjaan_mitra: {
      select: {
         id: true,
         posisi_pekerjaan: { select: { nama: true } },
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
            },
         },
      },
   },
};

export type KurikulumMitraFilter = querystring & {
   id_instansi?: string;
   id_program_studi?: string;
   id_tahun_kurikulum?: string;
};

const toOptionalId = (value?: string) => (value ? Number(value) : undefined);

const buildWhere = (filter: KurikulumMitraFilter): Prisma.kurikulum_mitraWhereInput => {
   const keyword = filter.search?.trim();
   const id_instansi = toOptionalId(filter.id_instansi);
   const id_program_studi = filter.id_program_studi || undefined;
   const id_tahun_kurikulum = filter.id_tahun_kurikulum || undefined;

   return {
      ...(keyword && {
         OR: [
            { instansi: { nama: { contains: keyword, mode: "insensitive" } } },
            { matakuliah_kurikulum: { matakuliah: { kode: { contains: keyword, mode: "insensitive" } } } },
            { matakuliah_kurikulum: { matakuliah: { nama: { contains: keyword, mode: "insensitive" } } } },
         ],
      }),
      ...(id_instansi && { id_instansi }),
      ...(id_program_studi && { id_program_studi }),
      ...(id_tahun_kurikulum && { id_tahun_kurikulum }),
   };
};

export const getAllRepository = async (prisma: PrismaClient, filter: KurikulumMitraFilter) => {
   const where = buildWhere(filter);

   const queries = {
      data: prisma.kurikulum_mitra.findMany({
         where,
         take: filter.take,
         skip: filter.skip,
         select: selectFields,
         orderBy: [{ instansi: { nama: "asc" } }, { create_at: "desc" }],
      }),
      total: prisma.kurikulum_mitra.count({ where }),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

export const createRepository = async (prisma: PrismaClient, payload: KurikulumMitraPayload[]) => {
   const create_at = DateHelper.now();

   return await prisma.kurikulum_mitra.createMany({
      data: payload.map((item) => ({ ...item, create_at })),
   });
};

export const updateRepository = async (prisma: PrismaClient, id: string, payload: KurikulumMitraPayload) => {
   return await prisma.kurikulum_mitra.update({
      where: { id },
      data: {
         ...payload,
         id_posisi_pekerjaan_mitra: payload.id_posisi_pekerjaan_mitra ?? null,
         update_at: DateHelper.now(),
      },
   });
};

export const deleteRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.kurikulum_mitra.delete({
      where: { id },
   });
};

export const getDetailRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.kurikulum_mitra.findUnique({
      where: { id },
      select: selectFields,
   });
};

export const getFormOptionsRepository = async (
   prisma: PrismaClient,
   id_instansi?: number,
   id_program_studi?: string,
   id_tahun_kurikulum?: string,
) => {
   const queries = {
      instansi: prisma.instansi.findMany({
         orderBy: { nama: "asc" },
         select: {
            id: true,
            nama: true,
         },
      }),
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
      posisi_pekerjaan_mitra: id_instansi
         ? prisma.posisi_pekerjaan_mitra.findMany({
              where: { id_instansi, aktif: "IYA" },
              orderBy: { posisi_pekerjaan: { nama: "asc" } },
              select: {
                 id: true,
                 posisi_pekerjaan: { select: { nama: true } },
              },
           })
         : Promise.resolve([]),
      matakuliah_kurikulum:
         id_program_studi && id_tahun_kurikulum
            ? prisma.matakuliah_kurikulum.findMany({
                 where: { id_program_studi, kurikulum_prodi: { id_tahun_kurikulum } },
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

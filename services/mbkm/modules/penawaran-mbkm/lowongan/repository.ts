import { PrismaClient } from "../../../../../generated/prisma/client";
import type { Prisma } from "../../../../../generated/prisma/client";
import type { ProgramMbkm } from "../../../../types/program_mbkm";
import { querystring } from "../../../common/schema";
import { DateHelper } from "../../../helpers/date";

export type LowonganMbkmFilter = querystring & { id_periode?: string; id_unit_pengampu?: string; program_mbkm?: ProgramMbkm | "" };

export type LowonganMbkmData = {
   id_periode: number;
   id_unit_pengampu: string;
   id_unit_pelaksana: string;
   id_jenis_aktivitas_mahasiswa: number;
   judul: string;
   program_mbkm: ProgramMbkm;
   tanggal_mulai: Date;
   tanggal_selesai: Date | null;
   durasi_aktivitas: string | null;
   kuota: number;
   sisa_kuota: number;
   id_instansi_tujuan: number;
   tanggal_awal_pendaftaran: Date;
   tanggal_akhir_pendaftaran: Date;
   nomor_sk: string | null;
   tanggal_sk: Date | null;
   deskripsi: string | null;
   capaian_dan_materi: string | null;
   user_modified?: string;
};

const selectList = {
   id: true,
   kode: true,
   judul: true,
   tanggal_mulai: true,
   tanggal_selesai: true,
   durasi_aktivitas: true,
   kuota: true,
   sisa_kuota: true,
   instansi: {
      select: {
         nama: true,
         posisi_pekerjaan_mitra: {
            where: { aktif: "IYA" },
            select: { id: true, posisi_pekerjaan: { select: { nama: true } } },
            orderBy: { posisi_pekerjaan: { nama: "asc" } },
         },
      },
   },
   jenis_aktivitas_mahasiswa: { select: { nama: true } },
   program_studi_lowongan_mbkm_id_unit_pengampuToprogram_studi: {
      select: { nama: true, tingkat_pend: { select: { jenjang: true } } },
   },
} as const;

const selectDetail = {
   id: true,
   kode: true,
   id_periode: true,
   id_unit_pengampu: true,
   id_unit_pelaksana: true,
   id_jenis_aktivitas_mahasiswa: true,
   judul: true,
   program_mbkm: true,
   tanggal_mulai: true,
   tanggal_selesai: true,
   durasi_aktivitas: true,
   kuota: true,
   sisa_kuota: true,
   id_instansi_tujuan: true,
   tanggal_awal_pendaftaran: true,
   tanggal_akhir_pendaftaran: true,
   nomor_sk: true,
   tanggal_sk: true,
   deskripsi: true,
   capaian_dan_materi: true,
   periode: { select: { nama: true } },
   instansi: {
      select: {
         nama: true,
         posisi_pekerjaan_mitra: {
            where: { aktif: "IYA" },
            select: { id: true, posisi_pekerjaan: { select: { nama: true } } },
            orderBy: { posisi_pekerjaan: { nama: "asc" } },
         },
      },
   },
   jenis_aktivitas_mahasiswa: { select: { nama: true } },
   program_studi_lowongan_mbkm_id_unit_pengampuToprogram_studi: {
      select: { nama: true, tingkat_pend: { select: { jenjang: true } } },
   },
   program_studi_lowongan_mbkm_id_unit_pelaksanaToprogram_studi: {
      select: { nama: true, tingkat_pend: { select: { jenjang: true } } },
   },
} as const;

const buildWhere = (filter: LowonganMbkmFilter): Prisma.lowongan_mbkmWhereInput => {
   const where: Prisma.lowongan_mbkmWhereInput = {};
   const keyword = filter.search?.trim();

   if (filter.id_periode) where.id_periode = Number(filter.id_periode);
   if (filter.id_unit_pengampu) where.id_unit_pengampu = filter.id_unit_pengampu;
   if (filter.program_mbkm) where.program_mbkm = filter.program_mbkm;

   if (keyword) {
      where.OR = [
         { kode: { contains: keyword, mode: "insensitive" } },
         { judul: { contains: keyword, mode: "insensitive" } },
         { jenis_aktivitas_mahasiswa: { nama: { contains: keyword, mode: "insensitive" } } },
         { instansi: { nama: { contains: keyword, mode: "insensitive" } } },
      ];
   }

   return where;
};

export const getAllRepository = async (prisma: PrismaClient, filter: LowonganMbkmFilter) => {
   const where = buildWhere(filter);

   const queries = {
      data: prisma.lowongan_mbkm.findMany({
         where,
         take: filter.take,
         skip: filter.skip,
         select: selectList,
         orderBy: [{ id_periode: "desc" }, { tanggal_awal_pendaftaran: "desc" }, { judul: "asc" }],
      }),
      total: prisma.lowongan_mbkm.count({ where }),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

export const getDetailRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.lowongan_mbkm.findUnique({
      where: { id },
      select: selectDetail,
   });
};

export const getKuotaRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.lowongan_mbkm.findUnique({
      where: { id },
      select: { kuota: true, sisa_kuota: true },
   });
};

export const getLastKodeRepository = async (prisma: PrismaClient, prefix: string) => {
   const data = await prisma.lowongan_mbkm.findFirst({
      where: { kode: { startsWith: prefix } },
      orderBy: { kode: "desc" },
      select: { kode: true },
   });

   return data?.kode ?? null;
};

export const createRepository = async (prisma: PrismaClient, payload: LowonganMbkmData & { kode: string }) => {
   return await prisma.lowongan_mbkm.create({
      data: { ...payload, create_at: DateHelper.now() },
   });
};

export const updateRepository = async (prisma: PrismaClient, id: string, payload: LowonganMbkmData) => {
   return await prisma.lowongan_mbkm.update({
      where: { id },
      data: { ...payload, update_at: DateHelper.now() },
   });
};

export const deleteRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.lowongan_mbkm.delete({
      where: { id },
   });
};

export const getFormOptionsRepository = async (prisma: PrismaClient) => {
   const queries = {
      periode: prisma.periode.findMany({
         orderBy: { id_periode: "desc" },
         select: { id_periode: true, nama: true },
      }),
      program_studi: prisma.program_studi.findMany({
         orderBy: { nama: "asc" },
         select: {
            id: true,
            nama: true,
            tingkat_pend: { select: { jenjang: true } },
         },
      }),
      jenis_aktivitas_mahasiswa: prisma.jenis_aktivitas_mahasiswa.findMany({
         where: { untuk_kampus_merdeka: true },
         orderBy: { nama: "asc" },
         select: { id: true, nama: true },
      }),
      instansi: prisma.instansi.findMany({
         orderBy: { nama: "asc" },
         select: { id: true, nama: true },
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

export type PembimbingMbkmFilter = querystring & { id_lowongan_mbkm: string };

export type PembimbingMbkmData = {
   id_lowongan_mbkm: string;
   nip: string;
   nama: string;
   pembimbing_ke: number;
   user_modified?: string;
};

const selectPembimbing = {
   id: true,
   id_lowongan_mbkm: true,
   nip: true,
   nama: true,
   pembimbing_ke: true,
} as const;

const buildPembimbingWhere = (filter: PembimbingMbkmFilter): Prisma.pembimbing_mbkmWhereInput => {
   const where: Prisma.pembimbing_mbkmWhereInput = { id_lowongan_mbkm: filter.id_lowongan_mbkm };
   const keyword = filter.search?.trim();

   if (keyword) {
      where.OR = [{ nip: { contains: keyword, mode: "insensitive" } }, { nama: { contains: keyword, mode: "insensitive" } }];
   }

   return where;
};

export const getAllPembimbingRepository = async (prisma: PrismaClient, filter: PembimbingMbkmFilter) => {
   const where = buildPembimbingWhere(filter);

   const queries = {
      data: prisma.pembimbing_mbkm.findMany({
         where,
         select: selectPembimbing,
         orderBy: [{ pembimbing_ke: "asc" }, { nama: "asc" }],
      }),
      total: prisma.pembimbing_mbkm.count({ where }),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

export const getDetailPembimbingRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.pembimbing_mbkm.findUnique({
      where: { id },
      select: selectPembimbing,
   });
};

export const isLowonganExistsRepository = async (prisma: PrismaClient, id: string) => {
   const data = await prisma.lowongan_mbkm.findUnique({
      where: { id },
      select: { id: true },
   });

   return data !== null;
};

export const createPembimbingRepository = async (prisma: PrismaClient, payload: PembimbingMbkmData & { id: string }) => {
   return await prisma.pembimbing_mbkm.create({
      data: { ...payload, create_at: DateHelper.now() },
   });
};

export const updatePembimbingRepository = async (prisma: PrismaClient, id: string, payload: PembimbingMbkmData) => {
   return await prisma.pembimbing_mbkm.update({
      where: { id },
      data: { ...payload, update_at: DateHelper.now() },
   });
};

export const deletePembimbingRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.pembimbing_mbkm.delete({
      where: { id },
   });
};

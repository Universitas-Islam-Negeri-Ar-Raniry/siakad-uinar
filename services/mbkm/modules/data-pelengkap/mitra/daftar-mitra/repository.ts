import { PrismaClient } from "../../../../../../generated/prisma/client";
import type { Prisma } from "../../../../../../generated/prisma/client";
import type { IyaTidak } from "../../../../../types/iya_tidak";
import type { Jeniskelamin } from "../../../../../types/jeniskelamin";
import { querystring } from "../../../../common/schema";
import { DateHelper } from "../../../../helpers/date";

export type DaftarMitraPayload = {
   nama: string;
   alamat: string | null;
   telepon: string | null;
   email: string | null;
   website: string | null;
   id_jenis_mitra: string | null;
   id_jenis_industri: string | null;
   id_ukuran_mitra: string | null;
   id_wilayah: string | null;
   user_modified?: string;
};

export type DaftarMitraFilePayload = {
   file_mou: string;
   link_file_mou: string;
   user_modified?: string;
};

const selectFields = {
   id: true,
   nama: true,
   alamat: true,
   telepon: true,
   email: true,
   website: true,
   id_jenis_mitra: true,
   id_jenis_industri: true,
   id_ukuran_mitra: true,
   id_wilayah: true,
   file_mou: true,
   link_file_mou: true,
   jenis_mitra: {
      select: { id: true, nama: true },
   },
   jenis_industri: {
      select: { id: true, nama: true },
   },
   ukuran_mitra: {
      select: { id: true, nama: true },
   },
   wilayah: {
      select: { id: true, nama: true },
   },
} as const;

export type DaftarMitraFilter = querystring & {
   id_jenis_mitra?: string;
   id_jenis_industri?: string;
   id_ukuran_mitra?: string;
};

const buildWhere = (filter: DaftarMitraFilter): Prisma.instansiWhereInput => {
   const keyword = filter.search?.trim();

   return {
      ...(keyword && {
         OR: [
            { nama: { contains: keyword, mode: "insensitive" } },
            { telepon: { contains: keyword, mode: "insensitive" } },
            { email: { contains: keyword, mode: "insensitive" } },
         ],
      }),
      ...(filter.id_jenis_mitra && { id_jenis_mitra: filter.id_jenis_mitra }),
      ...(filter.id_jenis_industri && { id_jenis_industri: filter.id_jenis_industri }),
      ...(filter.id_ukuran_mitra && { id_ukuran_mitra: filter.id_ukuran_mitra }),
   };
};

export const getAllRepository = async (prisma: PrismaClient, filter: DaftarMitraFilter) => {
   const where = buildWhere(filter);

   const queries = {
      data: prisma.instansi.findMany({
         where,
         take: filter.take,
         skip: filter.skip,
         select: selectFields,
         orderBy: { nama: "asc" },
      }),
      total: prisma.instansi.count({ where }),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

export const createRepository = async (prisma: PrismaClient, payload: DaftarMitraPayload) => {
   return await prisma.instansi.create({
      data: { ...payload, create_at: DateHelper.now() },
      select: { id: true },
   });
};

export const updateRepository = async (prisma: PrismaClient, id: number, payload: DaftarMitraPayload) => {
   return await prisma.instansi.update({
      where: { id },
      data: { ...payload, update_at: DateHelper.now() },
      select: { id: true },
   });
};

export const deleteRepository = async (prisma: PrismaClient, id: number) => {
   return await prisma.instansi.delete({
      where: { id },
      select: { id: true, link_file_mou: true },
   });
};

export const getDetailRepository = async (prisma: PrismaClient, id: number) => {
   return await prisma.instansi.findUnique({
      where: { id },
      select: selectFields,
   });
};

export const getFileMouRepository = async (prisma: PrismaClient, id: number) => {
   return await prisma.instansi.findUnique({
      where: { id },
      select: { id: true, link_file_mou: true },
   });
};

export const uploadMouRepository = async (prisma: PrismaClient, id: number, payload: DaftarMitraFilePayload) => {
   return await prisma.instansi.update({
      where: { id },
      data: { ...payload, update_at: DateHelper.now() },
      select: { id: true },
   });
};

export const getFormOptionsRepository = async (prisma: PrismaClient) => {
   const queries = {
      jenis_mitra: prisma.jenis_mitra.findMany({
         orderBy: { nama: "asc" },
         select: { id: true, nama: true },
      }),
      jenis_industri: prisma.jenis_industri.findMany({
         orderBy: { nama: "asc" },
         select: { id: true, nama: true },
      }),
      ukuran_mitra: prisma.ukuran_mitra.findMany({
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

export const cariWilayahRepository = async (prisma: PrismaClient, search: string) => {
   return await prisma.wilayah.findMany({
      where: { nama: { contains: search, mode: "insensitive" } },
      select: { id: true, nama: true },
      orderBy: { nama: "asc" },
      take: 25,
   });
};

export type PosisiPekerjaanMitraPayload = {
   id_instansi: number;
   id_posisi_pekerjaan: string;
   aktif: IyaTidak;
   user_modified?: string;
};

const selectPosisiPekerjaanFields = {
   id: true,
   aktif: true,
   id_instansi: true,
   id_posisi_pekerjaan: true,
   posisi_pekerjaan: {
      select: { id: true, nama: true },
   },
} as const;

export const getAllPosisiPekerjaanRepository = async (prisma: PrismaClient, id_instansi: number) => {
   return await prisma.posisi_pekerjaan_mitra.findMany({
      where: { id_instansi },
      select: selectPosisiPekerjaanFields,
      orderBy: { posisi_pekerjaan: { nama: "asc" } },
   });
};

export const createPosisiPekerjaanRepository = async (prisma: PrismaClient, payload: PosisiPekerjaanMitraPayload) => {
   return await prisma.posisi_pekerjaan_mitra.create({
      data: { ...payload, create_at: DateHelper.now() },
      select: { id: true },
   });
};

export const updatePosisiPekerjaanRepository = async (prisma: PrismaClient, id: string, payload: PosisiPekerjaanMitraPayload) => {
   return await prisma.posisi_pekerjaan_mitra.update({
      where: { id },
      data: { ...payload, update_at: DateHelper.now() },
      select: { id: true },
   });
};

export const deletePosisiPekerjaanRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.posisi_pekerjaan_mitra.delete({
      where: { id },
      select: { id: true },
   });
};

export const getDetailPosisiPekerjaanRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.posisi_pekerjaan_mitra.findUnique({
      where: { id },
      select: selectPosisiPekerjaanFields,
   });
};

export const getFormOptionsPosisiPekerjaanRepository = async (prisma: PrismaClient) => {
   const queries = {
      posisi_pekerjaan: prisma.posisi_pekerjaan.findMany({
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

export type PembimbingInstansiPayload = {
   id_instansi: number;
   nama_pegawai: string;
   gelar_depan: string | null;
   gelar_belakang: string | null;
   jekel: Jeniskelamin;
   id_agama: number | null;
   telepon: string;
   telepon_alternatif: string | null;
   email: string | null;
   alamat: string | null;
   user_modified?: string;
};

const selectPembimbingInstansiFields = {
   id: true,
   id_instansi: true,
   nama_pegawai: true,
   gelar_depan: true,
   gelar_belakang: true,
   jekel: true,
   id_agama: true,
   telepon: true,
   telepon_alternatif: true,
   email: true,
   alamat: true,
   agama: {
      select: { id: true, nama: true },
   },
} as const;

export const getAllPembimbingInstansiRepository = async (prisma: PrismaClient, id_instansi: number) => {
   return await prisma.pembimbing_instansi.findMany({
      where: { id_instansi },
      select: selectPembimbingInstansiFields,
      orderBy: { nama_pegawai: "asc" },
   });
};

export const createPembimbingInstansiRepository = async (prisma: PrismaClient, payload: PembimbingInstansiPayload) => {
   return await prisma.pembimbing_instansi.create({
      data: { ...payload, create_at: DateHelper.now() },
      select: { id: true },
   });
};

export const updatePembimbingInstansiRepository = async (prisma: PrismaClient, id: string, payload: PembimbingInstansiPayload) => {
   return await prisma.pembimbing_instansi.update({
      where: { id },
      data: { ...payload, update_at: DateHelper.now() },
      select: { id: true },
   });
};

export const deletePembimbingInstansiRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.pembimbing_instansi.delete({
      where: { id },
      select: { id: true },
   });
};

export const getDetailPembimbingInstansiRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.pembimbing_instansi.findUnique({
      where: { id },
      select: selectPembimbingInstansiFields,
   });
};

export const getFormOptionsPembimbingInstansiRepository = async (prisma: PrismaClient) => {
   const queries = {
      agama: prisma.agama.findMany({
         orderBy: { id: "asc" },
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

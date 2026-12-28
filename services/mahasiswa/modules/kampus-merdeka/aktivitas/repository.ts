import { PrismaClient } from "../../../../../generated/prisma/client";
import type { Prisma } from "../../../../../generated/prisma/client";
import type { ProgramMbkm } from "../../../../types/program_mbkm";
import type { querystring } from "../../../common/schema";
import { DateHelper } from "../../../helpers/date";

export type AktivitasFilter = querystring & {
   id_riwayat_pendidikan: string;
};

export type AktivitasData = {
   id_periode: number;
   id_jenis_aktivitas_mahasiswa: number;
   id_status_aktivitas_mbkm: string;
   id_riwayat_pendidikan: string;
   judul: string;
   judul_en: string | null;
   program_mbkm: ProgramMbkm;
   tanggal_mulai: Date;
   tanggal_selesai: Date;
   deskripsi: string | null;
   nomor_sk: string;
   tanggal_sk: Date;
   capaian_dan_materi: string | null;
   id_instansi: number;
   id_posisi_pekerjaan_mitra: string;
   user_modified: string;
};

const selectList = {
   id: true,
   judul: true,
   program_mbkm: true,
   tanggal_mulai: true,
   tanggal_selesai: true,
   periode: { select: { nama: true } },
   jenis_aktivitas_mahasiswa: { select: { nama: true } },
   status_aktivitas_mbkm: { select: { nama: true } },
   instansi: { select: { nama: true } },
   posisi_pekerjaan_mitra: { select: { posisi_pekerjaan: { select: { nama: true } } } },
} as const;

const selectDetail = {
   id: true,
   id_periode: true,
   id_jenis_aktivitas_mahasiswa: true,
   id_status_aktivitas_mbkm: true,
   judul: true,
   judul_en: true,
   program_mbkm: true,
   tanggal_mulai: true,
   tanggal_selesai: true,
   deskripsi: true,
   nomor_sk: true,
   tanggal_sk: true,
   capaian_dan_materi: true,
   id_instansi: true,
   id_posisi_pekerjaan_mitra: true,
   file_pendukung: true,
   link_file_pendukung: true,
   periode: { select: { nama: true } },
   jenis_aktivitas_mahasiswa: { select: { nama: true } },
   status_aktivitas_mbkm: { select: { nama: true } },
   instansi: { select: { nama: true } },
   posisi_pekerjaan_mitra: { select: { posisi_pekerjaan: { select: { nama: true } } } },
} as const;

const buildWhere = (filter: AktivitasFilter): Prisma.aktivitas_mbkmWhereInput => {
   const where: Prisma.aktivitas_mbkmWhereInput = {
      id_riwayat_pendidikan: filter.id_riwayat_pendidikan,
   };
   const keyword = filter.search?.trim();

   if (keyword) {
      where.OR = [
         { judul: { contains: keyword, mode: "insensitive" } },
         { instansi: { nama: { contains: keyword, mode: "insensitive" } } },
      ];
   }

   return where;
};

export const getRiwayatPendidikanRepository = async (prisma: PrismaClient, nim: string) => {
   return await prisma.riwayat_pendidikan.findUnique({
      where: { nim },
      select: { id: true },
   });
};

export const getAllRepository = async (prisma: PrismaClient, filter: AktivitasFilter) => {
   const where = buildWhere(filter);

   const queries = {
      data: prisma.aktivitas_mbkm.findMany({
         where,
         take: filter.take,
         skip: filter.skip,
         select: selectList,
         orderBy: [{ id_periode: "desc" }, { tanggal_mulai: "desc" }, { judul: "asc" }],
      }),
      total: prisma.aktivitas_mbkm.count({ where }),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

/** Detail hanya dikembalikan jika aktivitas milik riwayat pendidikan mahasiswa yang login. */
export const getDetailRepository = async (prisma: PrismaClient, id: string, id_riwayat_pendidikan: string) => {
   return await prisma.aktivitas_mbkm.findFirst({
      where: { id, id_riwayat_pendidikan },
      select: selectDetail,
   });
};

/**
 * Pilihan untuk form pendaftaran. Status aktivitas tidak disertakan karena diisi server.
 * Periode hanya yang sedang aktif (pendaftaran tidak dibuka untuk periode lain), tanpa semester pendek
 * seperti di admin MBKM. Instansi hanya yang memiliki posisi pekerjaan aktif, sesuai validasi saat pendaftaran.
 */
export const getFormOptionsRepository = async (prisma: PrismaClient) => {
   const queries = {
      periode: prisma.periode
         .findMany({
            where: { status: "AKTIF" },
            orderBy: { id_periode: "desc" },
            select: { id_periode: true, nama: true },
         })
         .then((items) => items.filter((e) => !String(e.id_periode).endsWith("3"))),
      jenis_aktivitas_mahasiswa: prisma.jenis_aktivitas_mahasiswa.findMany({
         where: { untuk_kampus_merdeka: true },
         orderBy: { nama: "asc" },
         select: { id: true, nama: true },
      }),
      instansi: prisma.instansi.findMany({
         where: { posisi_pekerjaan_mitra: { some: { aktif: "IYA" } } },
         orderBy: { nama: "asc" },
         select: {
            id: true,
            nama: true,
            posisi_pekerjaan_mitra: {
               where: { aktif: "IYA" },
               select: { id: true, posisi_pekerjaan: { select: { nama: true } } },
               orderBy: { posisi_pekerjaan: { nama: "asc" } },
            },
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

/** Data referensi untuk validasi pendaftaran, diambil sekaligus. */
export const getReferensiPendaftaranRepository = async (
   prisma: PrismaClient,
   id_periode: number,
   id_jenis_aktivitas_mahasiswa: number,
   id_posisi_pekerjaan_mitra: string,
) => {
   const [periode, jenisAktivitas, posisi] = await Promise.all([
      prisma.periode.findUnique({
         where: { id_periode },
         select: { id_periode: true, status: true },
      }),
      prisma.jenis_aktivitas_mahasiswa.findUnique({
         where: { id: id_jenis_aktivitas_mahasiswa },
         select: { untuk_kampus_merdeka: true },
      }),
      prisma.posisi_pekerjaan_mitra.findUnique({
         where: { id: id_posisi_pekerjaan_mitra },
         select: { id_instansi: true, aktif: true },
      }),
   ]);

   return { periode, jenisAktivitas, posisi };
};

export const createRepository = async (prisma: PrismaClient, payload: AktivitasData) => {
   return await prisma.aktivitas_mbkm.create({
      data: { ...payload, create_at: DateHelper.now() },
      select: { id: true },
   });
};

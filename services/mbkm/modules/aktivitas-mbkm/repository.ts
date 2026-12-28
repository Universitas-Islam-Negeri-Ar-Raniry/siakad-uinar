import { PrismaClient } from "../../../../generated/prisma/client";
import type { Prisma } from "../../../../generated/prisma/client";
import type { ProgramMbkm } from "../../../types/program_mbkm";
import { querystring } from "../../common/schema";
import { DateHelper } from "../../helpers/date";

export type AktivitasMbkmFilter = querystring & {
   id_periode?: string;
   id_status_aktivitas_mbkm?: string;
   program_mbkm?: ProgramMbkm | "";
};

export type AktivitasMbkmData = {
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
   user_modified?: string;
};

export type FilePendukungData = {
   file_pendukung: string;
   link_file_pendukung: string;
   user_modified?: string;
};

export type MatakuliahKonversiMbkmFilter = querystring & {
   id_aktivitas_mbkm: string;
};

export type MatakuliahKonversiMbkmData = {
   id_aktivitas_mbkm: string;
   id_matakuliah_kurikulum: string;
   user_modified?: string;
};

const selectMatakuliahKonversi = {
   id: true,
   id_aktivitas_mbkm: true,
   id_matakuliah_kurikulum: true,
   matakuliah_kurikulum: {
      select: {
         semester: true,
         status: true,
         matakuliah: { select: { kode: true, nama: true, sks: true } },
      },
   },
} as const;

const selectMahasiswa = {
   select: {
      nim: true,
      mahasiswa: { select: { nama_mahasiswa: true } },
   },
} as const;

const selectDetailMahasiswa = {
   select: {
      nim: true,
      mahasiswa: { select: { nama_mahasiswa: true } },
      program_studi: { select: { nama: true, tingkat_pend: { select: { jenjang: true } } } },
      tahun_kurikulum: { select: { tahun: true } },
   },
} as const;

const selectList = {
   id: true,
   judul: true,
   program_mbkm: true,
   tanggal_mulai: true,
   tanggal_selesai: true,
   nomor_sk: true,
   periode: { select: { nama: true } },
   jenis_aktivitas_mahasiswa: { select: { nama: true } },
   status_aktivitas_mbkm: { select: { nama: true } },
   riwayat_pendidikan: selectMahasiswa,
   instansi: { select: { nama: true } },
   posisi_pekerjaan_mitra: { select: { posisi_pekerjaan: { select: { nama: true } } } },
} as const;

const selectDetail = {
   id: true,
   id_periode: true,
   id_jenis_aktivitas_mahasiswa: true,
   id_status_aktivitas_mbkm: true,
   id_riwayat_pendidikan: true,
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
   riwayat_pendidikan: selectDetailMahasiswa,
   instansi: { select: { nama: true } },
   posisi_pekerjaan_mitra: { select: { posisi_pekerjaan: { select: { nama: true } } } },
} as const;

const buildWhere = (filter: AktivitasMbkmFilter): Prisma.aktivitas_mbkmWhereInput => {
   const where: Prisma.aktivitas_mbkmWhereInput = {};
   const keyword = filter.search?.trim();

   if (filter.id_periode) where.id_periode = Number(filter.id_periode);
   if (filter.id_status_aktivitas_mbkm) where.id_status_aktivitas_mbkm = filter.id_status_aktivitas_mbkm;
   if (filter.program_mbkm) where.program_mbkm = filter.program_mbkm;

   if (keyword) {
      where.OR = [
         { judul: { contains: keyword, mode: "insensitive" } },
         { nomor_sk: { contains: keyword, mode: "insensitive" } },
         { riwayat_pendidikan: { nim: { contains: keyword, mode: "insensitive" } } },
         { riwayat_pendidikan: { mahasiswa: { nama_mahasiswa: { contains: keyword, mode: "insensitive" } } } },
         { instansi: { nama: { contains: keyword, mode: "insensitive" } } },
      ];
   }

   return where;
};

export const getAllRepository = async (prisma: PrismaClient, filter: AktivitasMbkmFilter) => {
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

export const getDetailRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.aktivitas_mbkm.findUnique({
      where: { id },
      select: selectDetail,
   });
};

export const isAktivitasExistsRepository = async (prisma: PrismaClient, id: string) => {
   const data = await prisma.aktivitas_mbkm.findUnique({
      where: { id },
      select: { id: true },
   });

   return data !== null;
};

export const getPosisiPekerjaanMitraRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.posisi_pekerjaan_mitra.findUnique({
      where: { id },
      select: { id_instansi: true },
   });
};

export const getFormOptionsRepository = async (prisma: PrismaClient) => {
   const queries = {
      periode: prisma.periode
         .findMany({
            orderBy: { id_periode: "desc" },
            select: { id_periode: true, nama: true },
         })
         .then((items) => items.filter((e) => !String(e.id_periode).endsWith("3"))),
      jenis_aktivitas_mahasiswa: prisma.jenis_aktivitas_mahasiswa.findMany({
         where: { untuk_kampus_merdeka: true },
         orderBy: { nama: "asc" },
         select: { id: true, nama: true },
      }),
      status_aktivitas_mbkm: prisma.status_aktivitas_mbkm.findMany({
         orderBy: { id: "asc" },
         select: { id: true, nama: true },
      }),
      instansi: prisma.instansi.findMany({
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

export const cariMahasiswaRepository = async (prisma: PrismaClient, search: string) => {
   return await prisma.riwayat_pendidikan.findMany({
      where: {
         OR: [
            { nim: { contains: search, mode: "insensitive" } },
            { mahasiswa: { nama_mahasiswa: { contains: search, mode: "insensitive" } } },
         ],
      },
      select: {
         id: true,
         nim: true,
         mahasiswa: { select: { nama_mahasiswa: true } },
      },
      orderBy: { nim: "asc" },
      take: 25,
   });
};

export const createRepository = async (prisma: PrismaClient, payload: AktivitasMbkmData) => {
   return await prisma.aktivitas_mbkm.create({
      data: { ...payload, create_at: DateHelper.now() },
      select: { id: true },
   });
};

export const updateRepository = async (prisma: PrismaClient, id: string, payload: AktivitasMbkmData) => {
   return await prisma.aktivitas_mbkm.update({
      where: { id },
      data: { ...payload, update_at: DateHelper.now() },
   });
};

export const deleteRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.aktivitas_mbkm.delete({
      where: { id },
      select: { id: true, link_file_pendukung: true },
   });
};

export const getFilePendukungRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.aktivitas_mbkm.findUnique({
      where: { id },
      select: { id: true, link_file_pendukung: true },
   });
};

export const uploadFilePendukungRepository = async (prisma: PrismaClient, id: string, payload: FilePendukungData) => {
   return await prisma.aktivitas_mbkm.update({
      where: { id },
      data: { ...payload, update_at: DateHelper.now() },
      select: { id: true },
   });
};

const buildMatakuliahKonversiWhere = (filter: MatakuliahKonversiMbkmFilter): Prisma.matakuliah_konversi_mbkmWhereInput => {
   const where: Prisma.matakuliah_konversi_mbkmWhereInput = { id_aktivitas_mbkm: filter.id_aktivitas_mbkm };
   const keyword = filter.search?.trim();

   if (keyword) {
      where.OR = [
         { matakuliah_kurikulum: { matakuliah: { kode: { contains: keyword, mode: "insensitive" } } } },
         { matakuliah_kurikulum: { matakuliah: { nama: { contains: keyword, mode: "insensitive" } } } },
      ];
   }

   return where;
};

export const getAllMatakuliahKonversiRepository = async (prisma: PrismaClient, filter: MatakuliahKonversiMbkmFilter) => {
   const where = buildMatakuliahKonversiWhere(filter);

   const queries = {
      data: prisma.matakuliah_konversi_mbkm.findMany({
         where,
         take: filter.take,
         skip: filter.skip,
         select: selectMatakuliahKonversi,
         orderBy: [{ matakuliah_kurikulum: { semester: "asc" } }, { matakuliah_kurikulum: { matakuliah: { nama: "asc" } } }],
      }),
      total: prisma.matakuliah_konversi_mbkm.count({ where }),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

export const getDetailMatakuliahKonversiRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.matakuliah_konversi_mbkm.findUnique({
      where: { id },
      select: selectMatakuliahKonversi,
   });
};

export const getRiwayatPendidikanAktivitasRepository = async (prisma: PrismaClient, id: string) => {
   const data = await prisma.aktivitas_mbkm.findUnique({
      where: { id },
      select: { riwayat_pendidikan: { select: { id_prodi: true, id_kurikulum_prodi: true } } },
   });

   return data?.riwayat_pendidikan ?? null;
};

// Opsi mata kuliah diambil dari kurikulum prodi mahasiswa, tanpa mata kuliah yang sudah dikonversi pada aktivitas ini.
export const getMatakuliahKonversiFormOptionsRepository = async (
   prisma: PrismaClient,
   id_aktivitas_mbkm: string,
   riwayat: { id_prodi: string; id_kurikulum_prodi: string | null },
) => {
   return await prisma.matakuliah_kurikulum.findMany({
      where: {
         id_program_studi: riwayat.id_prodi,
         ...(riwayat.id_kurikulum_prodi ? { id_kurikulum_prodi: riwayat.id_kurikulum_prodi } : {}),
         matakuliah_konversi_mbkm: { none: { id_aktivitas_mbkm } },
      },
      select: {
         id: true,
         semester: true,
         matakuliah: { select: { kode: true, nama: true, sks: true } },
      },
      orderBy: [{ semester: "asc" }, { matakuliah: { nama: "asc" } }],
   });
};

export const createManyMatakuliahKonversiRepository = async (prisma: PrismaClient, payload: MatakuliahKonversiMbkmData[]) => {
   const create_at = DateHelper.now();

   return await prisma.matakuliah_konversi_mbkm.createMany({
      data: payload.map((item) => ({ ...item, create_at })),
   });
};

export const deleteMatakuliahKonversiRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.matakuliah_konversi_mbkm.delete({
      where: { id },
      select: { id: true },
   });
};

export type PembimbingAktivitasMbkmFilter = querystring & {
   id_aktivitas_mbkm: string;
};

export type PembimbingAktivitasMbkmData = {
   id_aktivitas_mbkm: string;
   id_jenis_pembimbing: string;
   nip: string;
   nama: string;
   telepon: string | null;
   email: string | null;
   pembimbing_ke: number;
   user_modified?: string;
};

const selectPembimbing = {
   id: true,
   id_aktivitas_mbkm: true,
   id_jenis_pembimbing: true,
   nip: true,
   nama: true,
   telepon: true,
   email: true,
   pembimbing_ke: true,
   jenis_pembimbing: { select: { nama: true } },
} as const satisfies Prisma.pembimbing_aktivitas_mbkmSelect;

type PembimbingRow = Prisma.pembimbing_aktivitas_mbkmGetPayload<{ select: typeof selectPembimbing }>;

// `pembimbing_ke` bertipe Decimal di database; dikirim sebagai number agar mudah dipakai frontend.
const toPembimbingResponse = (row: PembimbingRow) => ({ ...row, pembimbing_ke: row.pembimbing_ke.toNumber() });

const buildPembimbingWhere = (filter: PembimbingAktivitasMbkmFilter): Prisma.pembimbing_aktivitas_mbkmWhereInput => {
   const where: Prisma.pembimbing_aktivitas_mbkmWhereInput = { id_aktivitas_mbkm: filter.id_aktivitas_mbkm };
   const keyword = filter.search?.trim();

   if (keyword) {
      where.OR = [
         { nip: { contains: keyword, mode: "insensitive" } },
         { nama: { contains: keyword, mode: "insensitive" } },
         { email: { contains: keyword, mode: "insensitive" } },
      ];
   }

   return where;
};

export const getAllPembimbingRepository = async (prisma: PrismaClient, filter: PembimbingAktivitasMbkmFilter) => {
   const where = buildPembimbingWhere(filter);

   const queries = {
      data: prisma.pembimbing_aktivitas_mbkm
         .findMany({
            where,
            take: filter.take,
            skip: filter.skip,
            select: selectPembimbing,
            orderBy: [{ pembimbing_ke: "asc" }, { nama: "asc" }],
         })
         .then((items) => items.map(toPembimbingResponse)),
      total: prisma.pembimbing_aktivitas_mbkm.count({ where }),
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
   const data = await prisma.pembimbing_aktivitas_mbkm.findUnique({
      where: { id },
      select: selectPembimbing,
   });

   return data ? toPembimbingResponse(data) : null;
};

export const isPembimbingExistsRepository = async (prisma: PrismaClient, id: string) => {
   const data = await prisma.pembimbing_aktivitas_mbkm.findUnique({
      where: { id },
      select: { id: true },
   });

   return data !== null;
};

export const getPembimbingAktivitasIdRepository = async (prisma: PrismaClient, id: string) => {
   const data = await prisma.pembimbing_aktivitas_mbkm.findUnique({
      where: { id },
      select: { id_aktivitas_mbkm: true },
   });

   return data?.id_aktivitas_mbkm ?? null;
};

export const isJenisPembimbingExistsRepository = async (prisma: PrismaClient, id: string) => {
   const data = await prisma.jenis_pembimbing.findUnique({
      where: { id },
      select: { id: true },
   });

   return data !== null;
};

// `excludeId` dipakai saat update agar data yang sedang diubah tidak dianggap duplikat.
export const isPembimbingKeExistsRepository = async (
   prisma: PrismaClient,
   id_aktivitas_mbkm: string,
   pembimbing_ke: number,
   excludeId?: string,
) => {
   const data = await prisma.pembimbing_aktivitas_mbkm.findFirst({
      where: {
         id_aktivitas_mbkm,
         pembimbing_ke,
         ...(excludeId ? { id: { not: excludeId } } : {}),
      },
      select: { id: true },
   });

   return data !== null;
};

export const getPembimbingFormOptionsRepository = async (prisma: PrismaClient) => {
   const jenis_pembimbing = await prisma.jenis_pembimbing.findMany({
      orderBy: { nama: "asc" },
      select: { id: true, nama: true },
   });

   return { jenis_pembimbing };
};

export const createPembimbingRepository = async (prisma: PrismaClient, payload: PembimbingAktivitasMbkmData) => {
   return await prisma.pembimbing_aktivitas_mbkm.create({
      data: { ...payload, create_at: DateHelper.now() },
      select: { id: true },
   });
};

export const updatePembimbingRepository = async (prisma: PrismaClient, id: string, payload: PembimbingAktivitasMbkmData) => {
   return await prisma.pembimbing_aktivitas_mbkm.update({
      where: { id },
      data: { ...payload, update_at: DateHelper.now() },
      select: { id: true },
   });
};

export const deletePembimbingRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.pembimbing_aktivitas_mbkm.delete({
      where: { id },
      select: { id: true },
   });
};

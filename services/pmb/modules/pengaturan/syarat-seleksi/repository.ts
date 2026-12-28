import { PrismaClient } from "../../../../../generated/prisma/client";
import { DateHelper } from "../../../helpers/date";
import type { IyaTidak } from "../../../../types/iya_tidak";
import { syaratPendaftaranSelectFields } from "../periode-pendaftaran/repository";
import { bangunWhereSyaratSeleksi, URUTAN_SYARAT_SELEKSI, type FilterSyaratSeleksi } from "./aturan";

const selectFields = {
   ...syaratPendaftaranSelectFields,
   periode_pendaftaran: {
      select: {
         id: true,
         id_periode: true,
         status: true,
         tanggal_mulai: true,
         tanggal_berakhir: true,
         periode: { select: { id_periode: true, nama: true } },
         gelombang: { select: { id: true, nama: true } },
         jalur_pendaftaran: { select: { id: true, nama: true } },
      },
   },
   _count: { select: { berkas_pendaftar: true } },
} as const;

export const getAllRepository = async (prisma: PrismaClient, filter: FilterSyaratSeleksi & { take: number; skip: number }) => {
   const where = bangunWhereSyaratSeleksi(filter);

   const [data, total] = await Promise.all([
      prisma.syarat_pendaftaran.findMany({
         where,
         take: filter.take,
         skip: filter.skip,
         select: selectFields,
         orderBy: URUTAN_SYARAT_SELEKSI,
      }),
      prisma.syarat_pendaftaran.count({ where }),
   ]);

   return { data, total };
};

/** Pilihan filter: periode yang sudah punya syarat pendaftaran (terbaru lebih dulu) dan jenis syarat seleksi. */
export const getFormOptionsRepository = async (prisma: PrismaClient) => {
   const [periode_pendaftaran, jenis_syarat_seleksi] = await Promise.all([
      prisma.periode_pendaftaran.findMany({
         where: { syarat_pendaftaran: { some: {} } },
         select: {
            id: true,
            tanggal_mulai: true,
            periode: { select: { nama: true } },
            gelombang: { select: { nama: true } },
            jalur_pendaftaran: { select: { nama: true } },
         },
         orderBy: [{ tanggal_mulai: "desc" }, { id: "asc" }],
      }),
      prisma.jenis_syarat_seleksi.findMany({
         orderBy: { nama: "asc" },
         select: { id: true, kode: true, nama: true },
      }),
   ]);

   return { periode_pendaftaran, jenis_syarat_seleksi };
};

/** Hanya status wajib yang diubah; mengembalikan jumlah baris yang diperbarui (0 jika id tidak ditemukan). */
export const updateWajibRepository = async (prisma: PrismaClient, id: string, wajib: IyaTidak, username?: string) => {
   const { count } = await prisma.syarat_pendaftaran.updateMany({
      where: { id },
      data: { wajib, user_modified: username, update_at: DateHelper.now() },
   });

   return count;
};

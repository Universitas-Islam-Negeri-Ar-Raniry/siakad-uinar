import { Prisma, PrismaClient } from "../../../../../generated/prisma/client";
import { selectJadwalSeleksi } from "./jadwal";

/** Hanya kolom yang aman untuk publik; data internal (kode pendaftar, kuota, prefix NIM) tidak ikut. */
const selectFields = {
   id: true,
   id_periode: true,
   status: true,
   tanggal_mulai: true,
   tanggal_berakhir: true,
   tanggal_akhir_finalisasi: true,
   tanggal_awal_daftar_ulang: true,
   tanggal_akhir_daftar_ulang: true,
   buka_kip_kuliah: true,
   buka_beasiswa: true,
   khusus_klaim: true,
   gelombang: { select: { nama: true } },
   jalur_pendaftaran: { select: { id: true, nama: true, keterangan: true } },
   sistem_kuliah: { select: { nama: true } },
   tingkat_pend: { select: { jenjang: true } },
   jenis_program_periode_pendaftaran: {
      select: {
         id: true,
         jenis_program: { select: { nama: true } },
         tarif_formulir: { select: { nominal: true }, take: 1 },
         program_studi_pendaftaran: {
            select: {
               program_studi: { select: { id: true, nama: true, tingkat_pend: { select: { jenjang: true } } } },
            },
            orderBy: { program_studi: { nama: "asc" } },
         },
      },
      orderBy: { jenis_program: { nama: "asc" } },
   },
   syarat_pendaftaran: {
      select: { syarat_seleksi: { select: { nama: true } } },
      orderBy: { syarat_seleksi: { nama: "asc" } },
   },
   jadwal_seleksi_pendaftaran: selectJadwalSeleksi,
} satisfies Prisma.periode_pendaftaranSelect;

export type PeriodePublikRow = Prisma.periode_pendaftaranGetPayload<{ select: typeof selectFields }>;

export const getAllAktifRepository = async (prisma: PrismaClient): Promise<PeriodePublikRow[]> =>
   await prisma.periode_pendaftaran.findMany({
      where: { status: "AKTIF" },
      select: selectFields,
      orderBy: [{ tanggal_mulai: "asc" }],
   });

export const getDetailAktifRepository = async (prisma: PrismaClient, id: string): Promise<PeriodePublikRow | null> =>
   await prisma.periode_pendaftaran.findFirst({
      where: { id, status: "AKTIF" },
      select: selectFields,
   });

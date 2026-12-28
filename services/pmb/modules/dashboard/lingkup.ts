import { Prisma, PrismaClient } from "../../../../generated/prisma/client";
import type { JadwalPeriode } from "./aturan";
import { pilihPeriodeAkademikDefault } from "./bantu";
import { SYARAT_PENDAFTAR, syaratPendaftarSql } from "./tab/statistik-sql";

export type Lingkup = { id_periode: number; label: string; id_periode_pendaftaran: string[] };

export type QueryLingkup = { id_periode?: number; id_gelombang?: string; id_jalur_pendaftaran?: number };

/** Client utama (`prisma/prisma.ts`) mengubah Date jadi string ISO, jadi terima keduanya. */
const keTanggal = (value: Date | string | null) =>
   value ? (value instanceof Date ? value.toISOString() : String(value)).slice(0, 10) : null;

const selectJadwal = {
   id_periode: true,
   tanggal_mulai: true,
   tanggal_berakhir: true,
   tanggal_akhir_finalisasi: true,
   tanggal_akhir_perbaikan_berkas: true,
   tanggal_pengumuman: true,
   tanggal_awal_daftar_ulang: true,
   tanggal_akhir_daftar_ulang: true,
} as const;

/**
 * Lingkup filter dashboard: daftar `periode_pendaftaran` untuk periode akademik (+ gelombang/jalur opsional).
 * Tanpa `id_periode`: periode akademik dari periode pendaftaran AKTIF (yang berjalan dulu), lalu yang terbaru.
 * `null` bila tak ada periode akademik yang bisa dipilih; daftar id kosong bila filter tidak menemukan apa pun.
 */
export const getLingkup = async (prisma: PrismaClient, query: QueryLingkup, hariIni: string): Promise<Lingkup | null> => {
   let idPeriode = query.id_periode ?? null;

   if (idPeriode === null) {
      const aktif = await prisma.periode_pendaftaran.findMany({
         where: { status: "AKTIF" },
         orderBy: { tanggal_mulai: "desc" },
         select: selectJadwal,
      });
      idPeriode = pilihPeriodeAkademikDefault(
         aktif.map((row) => ({
            id_periode: Number(row.id_periode),
            jadwal: {
               tanggal_mulai: keTanggal(row.tanggal_mulai)!,
               tanggal_berakhir: keTanggal(row.tanggal_berakhir)!,
               tanggal_akhir_finalisasi: keTanggal(row.tanggal_akhir_finalisasi)!,
               tanggal_akhir_perbaikan_berkas: keTanggal(row.tanggal_akhir_perbaikan_berkas),
               tanggal_pengumuman: keTanggal(row.tanggal_pengumuman),
               tanggal_awal_daftar_ulang: keTanggal(row.tanggal_awal_daftar_ulang)!,
               tanggal_akhir_daftar_ulang: keTanggal(row.tanggal_akhir_daftar_ulang)!,
            } satisfies JadwalPeriode,
         })),
         hariIni,
      );

      if (idPeriode === null) {
         const terbaru = await prisma.periode_pendaftaran.findFirst({ orderBy: { tanggal_mulai: "desc" }, select: { id_periode: true } });
         idPeriode = terbaru ? Number(terbaru.id_periode) : null;
      }
   }

   if (idPeriode === null) return null;

   const periode = await prisma.periode.findUnique({ where: { id_periode: idPeriode }, select: { nama: true } });
   if (!periode) return null;

   const rows = await prisma.periode_pendaftaran.findMany({
      where: {
         id_periode: idPeriode,
         ...(query.id_gelombang ? { id_gelombang: query.id_gelombang } : {}),
         ...(query.id_jalur_pendaftaran ? { id_jalur_pendaftaran: query.id_jalur_pendaftaran } : {}),
      },
      select: { id: true },
   });

   return { id_periode: idPeriode, label: periode.nama, id_periode_pendaftaran: rows.map((row) => row.id) };
};

/** Kondisi SQL standar semua hitungan dashboard (basis Pendaftar); alias tabel pendaftar harus `p`. Daftar id kosong → tidak ada baris. */
export const scopeSql = (lingkup: Lingkup): Prisma.Sql =>
   Prisma.sql`p.id_periode_pendaftaran = ANY(${lingkup.id_periode_pendaftaran}::uuid[]) AND ${syaratPendaftarSql()}`;

/** Bentuk Prisma Query API dari `scopeSql`. */
export const scopeWhere = (lingkup: Lingkup) =>
   ({ id_periode_pendaftaran: { in: lingkup.id_periode_pendaftaran }, ...SYARAT_PENDAFTAR }) satisfies Prisma.pendaftarWhereInput;

/** Lingkup antrian kerja verifikasi: semua pendaftar aktif, sudah bayar formulir atau belum. */
export const scopeAntrianSql = (lingkup: Lingkup): Prisma.Sql =>
   Prisma.sql`p.id_periode_pendaftaran = ANY(${lingkup.id_periode_pendaftaran}::uuid[]) AND p.aktif = 'IYA'`;

/** Pilihan filter: hanya periode akademik, gelombang, dan jalur yang punya periode_pendaftaran. */
export const getFilterOptions = async (prisma: PrismaClient, hariIni: string) => {
   const dipakai = { periode_pendaftaran: { some: {} } };
   const [periode, gelombang, jalur, lingkupDefault] = await Promise.all([
      prisma.periode.findMany({ where: dipakai, orderBy: { id_periode: "desc" }, select: { id_periode: true, nama: true } }),
      prisma.gelombang.findMany({ where: dipakai, orderBy: { nama: "asc" }, select: { id: true, nama: true } }),
      prisma.jalur_pendaftaran.findMany({ where: dipakai, orderBy: { nama: "asc" }, select: { id: true, nama: true } }),
      getLingkup(prisma, {}, hariIni),
   ]);
   return {
      periode: periode.map((row) => ({ ...row, id_periode: Number(row.id_periode) })),
      gelombang,
      jalur,
      default_id_periode: lingkupDefault?.id_periode ?? null,
   };
};

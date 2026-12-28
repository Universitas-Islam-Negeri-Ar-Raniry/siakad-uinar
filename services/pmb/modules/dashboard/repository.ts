import { Prisma, PrismaClient } from "../../../../generated/prisma/client";
import { statusVerifikasiSql } from "../pendaftar/repository";
import { pilihPeriodeDefault, type JadwalPeriode } from "./aturan";
import { scopeAntrianSql, type Lingkup } from "./lingkup";

/** Client utama (`prisma/prisma.ts`) mengubah Date jadi string ISO, jadi terima keduanya. */
const keTanggal = (value: Date | string | null) =>
   value ? (value instanceof Date ? value.toISOString() : String(value)).slice(0, 10) : null;

const selectPeriode = {
   id: true,
   tanggal_mulai: true,
   tanggal_berakhir: true,
   tanggal_akhir_finalisasi: true,
   tanggal_akhir_perbaikan_berkas: true,
   tanggal_pengumuman: true,
   tanggal_awal_daftar_ulang: true,
   tanggal_akhir_daftar_ulang: true,
   periode: { select: { nama: true } },
   gelombang: { select: { nama: true } },
   jalur_pendaftaran: { select: { nama: true } },
} as const;

type BarisPeriode = Prisma.periode_pendaftaranGetPayload<{ select: typeof selectPeriode }>;

const bentukPeriode = (periode: BarisPeriode) => {
   const jadwal: JadwalPeriode = {
      tanggal_mulai: keTanggal(periode.tanggal_mulai)!,
      tanggal_berakhir: keTanggal(periode.tanggal_berakhir)!,
      tanggal_akhir_finalisasi: keTanggal(periode.tanggal_akhir_finalisasi)!,
      tanggal_akhir_perbaikan_berkas: keTanggal(periode.tanggal_akhir_perbaikan_berkas),
      tanggal_pengumuman: keTanggal(periode.tanggal_pengumuman),
      tanggal_awal_daftar_ulang: keTanggal(periode.tanggal_awal_daftar_ulang)!,
      tanggal_akhir_daftar_ulang: keTanggal(periode.tanggal_akhir_daftar_ulang)!,
   };

   return {
      id: periode.id,
      label: [periode.periode?.nama, periode.gelombang?.nama, periode.jalur_pendaftaran?.nama].filter(Boolean).join(" · "),
      jadwal,
   };
};

/** Periode pendaftaran "berjalan" dalam lingkup: yang sedang berlangsung dulu, selain itu yang terbaru. Null bila lingkup kosong. */
export const getBerjalanRepository = async (prisma: PrismaClient, lingkup: Lingkup, hariIni: string) => {
   if (lingkup.id_periode_pendaftaran.length === 0) return null;

   const rows = await prisma.periode_pendaftaran.findMany({
      where: { id: { in: lingkup.id_periode_pendaftaran } },
      orderBy: { tanggal_mulai: "desc" },
      select: selectPeriode,
   });
   return pilihPeriodeDefault(rows.map(bentukPeriode), hariIni);
};

/** Antrian kerja + hitungan tahap verifikasi; status memakai `statusVerifikasiSql` agar sama dengan filter `/pendaftar`. Raw SQL: lihat `statusVerifikasiSql`. */
export const getAntrianRepository = async (prisma: PrismaClient, lingkup: Lingkup) => {
   const scope = scopeAntrianSql(lingkup);
   const [[status], [lain]] = await Promise.all([
      prisma.$queryRaw<{ perlu_verifikasi: number; menunggu_perbaikan: number; terverifikasi: number; finalisasi: number }[]>`SELECT
         COUNT(*) FILTER (WHERE s.status = 'PERLU_VERIFIKASI')::int AS perlu_verifikasi,
         COUNT(*) FILTER (WHERE s.status = 'MENUNGGU_PERBAIKAN')::int AS menunggu_perbaikan,
         COUNT(*) FILTER (WHERE s.status = 'TERVERIFIKASI')::int AS terverifikasi,
         COUNT(*) FILTER (WHERE s.status <> 'BELUM_FINALISASI')::int AS finalisasi
      FROM (${statusVerifikasiSql(scope)}) s`,
      prisma.$queryRaw<{ foto_menunggu: number; daftar_ulang_belum_lunas: number }[]>`SELECT
         (SELECT COUNT(*)::int FROM pendaftar p
            WHERE ${scope} AND p.finalisasi_data = 'IYA' AND p.status_verifikasi_foto = 'MENUNGGU') AS foto_menunggu,
         (SELECT COUNT(*)::int FROM daftar_ulang_pendaftar d JOIN pendaftar p ON p.id = d.id_pendaftar
            WHERE ${scope} AND d.lunas_pada IS NULL) AS daftar_ulang_belum_lunas`,
   ]);

   return { ...status, ...lain };
};

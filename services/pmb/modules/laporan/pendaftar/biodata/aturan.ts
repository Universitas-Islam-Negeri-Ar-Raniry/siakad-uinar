import type { Prisma } from "../../../../../../generated/prisma/client";
import { STATUS_VERIFIKASI_PENDAFTAR } from "../../../pendaftar/verifikasi-berkas";

/** Pilihan filter status: status akun pendaftar atau tahap pemeriksaan berkasnya. */
export const STATUS_LAPORAN = ["AKTIF", "TIDAK_AKTIF", ...STATUS_VERIFIKASI_PENDAFTAR] as const;
export type StatusLaporan = (typeof STATUS_LAPORAN)[number];

export type FilterBiodata = {
   id_periode?: number;
   id_jalur_pendaftaran?: number;
   id_gelombang?: string;
   id_sistem_kuliah?: string;
   id_jenis_seleksi?: string;
   id_program_studi?: string;
   status?: StatusLaporan;
   tanggal_awal?: string;
   tanggal_akhir?: string;
};

/** Syarat pada periode pendaftaran; `undefined` bila tidak ada filter periode, jalur, gelombang, sistem kuliah, atau seleksi. */
export const wherePeriode = (f: FilterBiodata): Prisma.periode_pendaftaranWhereInput | undefined => {
   const where: Prisma.periode_pendaftaranWhereInput = {
      ...(f.id_periode ? { id_periode: f.id_periode } : {}),
      ...(f.id_jalur_pendaftaran ? { id_jalur_pendaftaran: f.id_jalur_pendaftaran } : {}),
      ...(f.id_gelombang ? { id_gelombang: f.id_gelombang } : {}),
      ...(f.id_sistem_kuliah ? { id_sistem_kuliah: f.id_sistem_kuliah } : {}),
      ...(f.id_jenis_seleksi ? { seleksi_pendaftaran: { some: { id_jenis_seleksi: f.id_jenis_seleksi } } } : {}),
   };
   return Object.keys(where).length ? where : undefined;
};

/** Semua filter kecuali tahap pemeriksaan berkas setelah finalisasi, yang dihitung di repository. */
export const whereBiodata = (f: FilterBiodata): Prisma.pendaftarWhereInput => {
   const periode = wherePeriode(f);
   return {
      ...(periode ? { periode_pendaftaran: periode } : {}),
      ...(f.id_program_studi ? { pilihan_prodi_pendaftar: { some: { id_program_studi: f.id_program_studi } } } : {}),
      ...(f.status === "AKTIF" ? { aktif: "IYA" } : {}),
      ...(f.status === "TIDAK_AKTIF" ? { aktif: "TIDAK" } : {}),
      ...(f.status === "BELUM_FINALISASI" ? { finalisasi_data: "TIDAK" } : {}),
      ...(f.tanggal_awal || f.tanggal_akhir
         ? {
              tanggal_daftar: {
                 ...(f.tanggal_awal ? { gte: new Date(f.tanggal_awal) } : {}),
                 ...(f.tanggal_akhir ? { lte: new Date(f.tanggal_akhir) } : {}),
              },
           }
         : {}),
   };
};

/** `2026-12-09T00:00:00.000Z` menjadi `09-12-2026`; kosong bila tidak ada tanggal. */
export const tanggalLaporan = (nilai: Date | string | null | undefined): string =>
   nilai ? (nilai instanceof Date ? nilai.toISOString() : nilai).slice(0, 10).split("-").reverse().join("-") : "";

type Alamat = { jalan: string; dusun: string; rt: string | null; rw: string | null; kelurahan: string | null };

/** Alamat satu baris tanpa bagian yang kosong. */
export const alamatLaporan = (a: Alamat): string =>
   [a.jalan, a.dusun, a.rt || a.rw ? `RT ${a.rt || "-"}/RW ${a.rw || "-"}` : "", a.kelurahan]
      .map((s) => s?.trim())
      .filter(Boolean)
      .join(", ");

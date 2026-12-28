import { Prisma } from "../../../../../generated/prisma/client";
import { STATUS_VERIFIKASI_PENDAFTAR, type StatusVerifikasi, type StatusVerifikasiPendaftar } from "../../pendaftar/verifikasi-berkas";

export type FilterSyarat = { id_periode_pendaftaran?: string; id_jenis_program?: string; status?: StatusVerifikasiPendaftar; search?: string };
export type QuerySyarat = { id_periode_pendaftaran?: string; id_jenis_program?: string; status?: string; search?: string };
export type JumlahBerkas = { syarat: number; wajib: number; valid: number; menunggu: number; tidak_valid: number; belum_diunggah: number };
export type RingkasanSyarat = { pendaftar: number; belum_finalisasi: number; perlu_verifikasi: number; menunggu_perbaikan: number; terverifikasi: number };

/** Sama dengan label status di daftar pendaftar (frontend). */
export const LABEL_STATUS_SYARAT: Record<StatusVerifikasiPendaftar, string> = {
   BELUM_FINALISASI: "Belum finalisasi",
   PERLU_VERIFIKASI: "Perlu verifikasi",
   MENUNGGU_PERBAIKAN: "Menunggu perbaikan",
   TERVERIFIKASI: "Terverifikasi",
};

export const LABEL_STATUS_BERKAS: Record<StatusVerifikasi, string> = {
   MENUNGGU: "Menunggu verifikasi",
   VALID: "Valid",
   TIDAK_VALID: "Tidak valid",
};

/** TTL cache daftar dan ringkasan (detik). Unggah berkas dan finalisasi dari portal tidak menghapus cache ini. */
export const TTL_SYARAT = 60;

/** Dihapus setelah verifikasi berkas dan pas foto. */
export const POLA_CACHE_SYARAT_SELEKSI = "GET:/seleksi/syarat-seleksi*";

const adalahStatus = (s: string): s is StatusVerifikasiPendaftar => (STATUS_VERIFIKASI_PENDAFTAR as readonly string[]).includes(s);

/** Query string mengirim "" saat filter belum dipilih. */
export const filterDariQuery = (q: QuerySyarat): FilterSyarat => {
   const search = q.search?.trim();
   return {
      ...(q.id_periode_pendaftaran ? { id_periode_pendaftaran: q.id_periode_pendaftaran } : {}),
      ...(q.id_jenis_program ? { id_jenis_program: q.id_jenis_program } : {}),
      ...(q.status && adalahStatus(q.status) ? { status: q.status } : {}),
      ...(search ? { search } : {}),
   };
};

/**
 * Kondisi SQL (alias `p` = pendaftar) untuk pendaftar aktif yang lolos filter, apa pun status finalisasinya.
 * Filter status tidak di sini: pemanggil menyaring hasil `statusVerifikasiSql`.
 */
export const lingkupSyarat = (f: FilterSyarat): Prisma.Sql[] => {
   const cari = f.search ? `%${f.search.replace(/[\\%_]/g, "\\$&")}%` : null;
   return [
      Prisma.sql`p.aktif = 'IYA'`,
      ...(f.id_periode_pendaftaran ? [Prisma.sql`p.id_periode_pendaftaran = ${f.id_periode_pendaftaran}::uuid`] : []),
      ...(f.id_jenis_program
         ? [Prisma.sql`p.id_jenis_program_periode_pendaftaran IN (SELECT id FROM jenis_program_periode_pendaftaran WHERE id_jenis_program = ${f.id_jenis_program}::uuid)`]
         : []),
      ...(cari ? [Prisma.sql`(p.nama_mahasiswa ILIKE ${cari} OR p.kode_pendaftar ILIKE ${cari} OR p.nik ILIKE ${cari})`] : []),
   ];
};

/** Jumlah berkas per status untuk syarat periode pendaftar. Hanya syarat wajib tanpa berkas yang dihitung belum diunggah. */
export const hitungBerkas = (
   syarat: { id: string; wajib: "IYA" | "TIDAK" }[],
   berkas: { id_syarat_pendaftaran: string; status_verifikasi: StatusVerifikasi }[],
): JumlahBerkas => {
   const statusPerSyarat = new Map(berkas.map((b) => [b.id_syarat_pendaftaran, b.status_verifikasi]));
   const hasil: JumlahBerkas = { syarat: syarat.length, wajib: 0, valid: 0, menunggu: 0, tidak_valid: 0, belum_diunggah: 0 };
   for (const s of syarat) {
      const status = statusPerSyarat.get(s.id);
      if (s.wajib === "IYA") hasil.wajib++;
      if (status === "VALID") hasil.valid++;
      else if (status === "MENUNGGU") hasil.menunggu++;
      else if (status === "TIDAK_VALID") hasil.tidak_valid++;
      else if (s.wajib === "IYA") hasil.belum_diunggah++;
   }
   return hasil;
};

export const ringkasSyarat = (baris: { status: StatusVerifikasiPendaftar; jumlah: number }[]): RingkasanSyarat => {
   const jumlah = (status: StatusVerifikasiPendaftar) => baris.filter((b) => b.status === status).reduce((s, b) => s + b.jumlah, 0);
   return {
      pendaftar: baris.reduce((s, b) => s + b.jumlah, 0),
      belum_finalisasi: jumlah("BELUM_FINALISASI"),
      perlu_verifikasi: jumlah("PERLU_VERIFIKASI"),
      menunggu_perbaikan: jumlah("MENUNGGU_PERBAIKAN"),
      terverifikasi: jumlah("TERVERIFIKASI"),
   };
};

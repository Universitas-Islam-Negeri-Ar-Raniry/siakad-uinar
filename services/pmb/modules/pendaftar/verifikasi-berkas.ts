/** Aturan murni verifikasi berkas pendaftar: tanpa I/O agar bisa diuji langsung. */

export type StatusVerifikasi = "MENUNGGU" | "VALID" | "TIDAK_VALID";

export type StatusVerifikasiPendaftar = "BELUM_FINALISASI" | "PERLU_VERIFIKASI" | "MENUNGGU_PERBAIKAN" | "TERVERIFIKASI";

export const STATUS_VERIFIKASI_PENDAFTAR: readonly StatusVerifikasiPendaftar[] = [
   "BELUM_FINALISASI",
   "PERLU_VERIFIKASI",
   "MENUNGGU_PERBAIKAN",
   "TERVERIFIKASI",
];

export const CATATAN_MAKS = 500;

/** Catatan wajib untuk TIDAK_VALID dan dibatasi panjangnya. */
export const validasiVerifikasi = (body: { status: string; catatan?: string | null }): Record<string, string> => {
   const catatan = body.catatan?.trim() ?? "";
   if (catatan.length > CATATAN_MAKS) return { catatan: `Catatan maksimal ${CATATAN_MAKS} karakter.` };
   if (body.status === "TIDAK_VALID" && !catatan) return { catatan: "Catatan wajib diisi bila berkas tidak valid." };
   return {};
};

/**
 * Alasan pendaftar final tidak boleh mengunggah berkas satu syarat; `null` bila boleh.
 * Boleh hanya untuk berkas TIDAK_VALID, atau berkas wajib yang belum ada, sampai batas perbaikan (inklusif).
 * `status` `null` berarti berkas belum diunggah; `batas` dan `hari` berformat `YYYY-MM-DD`.
 */
export const alasanTolakPerbaikan = (input: {
   wajib: "IYA" | "TIDAK";
   status: StatusVerifikasi | null;
   batas: string | null;
   hari: string;
}): string | null => {
   const perluPerbaikan = input.status === "TIDAK_VALID" || (input.status === null && input.wajib === "IYA");
   if (!perluPerbaikan) return "Berkas ini tidak dalam status perlu perbaikan.";
   if (!input.batas) return "Masa perbaikan berkas tidak dibuka.";
   if (input.hari > input.batas) return "Batas perbaikan berkas sudah lewat.";
   return null;
};

/** Batas perbaikan berkas opsional, tetapi tidak boleh sebelum tanggal akhir finalisasi. */
export const validasiBatasPerbaikan = (body: {
   tanggal_akhir_finalisasi: string;
   tanggal_akhir_perbaikan_berkas?: string | null;
}): Record<string, string> =>
   body.tanggal_akhir_perbaikan_berkas && body.tanggal_akhir_perbaikan_berkas < body.tanggal_akhir_finalisasi
      ? { tanggal_akhir_perbaikan_berkas: "Batas perbaikan berkas tidak boleh sebelum tanggal akhir finalisasi." }
      : {};

type BerkasAdmin = {
   nama_berkas: string | null;
   mime_type: string | null;
   link: string | null;
   diperbarui: string | null;
   status_verifikasi: StatusVerifikasi;
   catatan_verifikasi: string | null;
};

/**
 * Berkas versi portal: tanpa id internal, nama verifikator, dan riwayat.
 * Username admin (akun Keycloak) tidak boleh sampai ke pendaftar.
 */
export const berkasUntukPendaftar = <T extends BerkasAdmin>(berkas: T | null): BerkasAdmin | null =>
   berkas && {
      nama_berkas: berkas.nama_berkas,
      mime_type: berkas.mime_type,
      link: berkas.link,
      diperbarui: berkas.diperbarui,
      status_verifikasi: berkas.status_verifikasi,
      catatan_verifikasi: berkas.catatan_verifikasi,
   };

export type KolomFoto = {
   foto_link_view: string | null;
   foto_mime_type: string | null;
   foto_diperbarui: Date | string | null;
   status_verifikasi_foto: StatusVerifikasi | null;
   catatan_verifikasi_foto: string | null;
   foto_diverifikasi_oleh: string | null;
};

/** Token versi foto: `foto_diperbarui` dalam ISO; ekstensi Prisma bisa sudah mengubahnya jadi string. */
export const tokenFoto = (waktu: Date | string | null) => (waktu ? new Date(waktu).toISOString() : null);

/**
 * Pas foto versi klien: tanpa tautan Drive dan tanpa nama verifikator.
 * Gambar diambil lewat endpoint `foto` yang dijaga autentikasi.
 */
export const fotoUntukKlien = (p: KolomFoto) => ({
   ada: Boolean(p.foto_link_view),
   mime_type: p.foto_mime_type,
   // Juga token konkurensi verifikasi foto.
   diperbarui: tokenFoto(p.foto_diperbarui),
   status_verifikasi: p.status_verifikasi_foto,
   catatan_verifikasi: p.catatan_verifikasi_foto,
});

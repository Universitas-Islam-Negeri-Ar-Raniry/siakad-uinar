import type { IyaTidak } from "../../../types/iya_tidak";

/**
 * Status final/aktif untuk ubah data admin. Kolom yang tidak dikirim mempertahankan nilai tersimpan; tanpa ini
 * body tanpa `finalisasi_data` diam-diam membatalkan finalisasi (melewati guard berkas terverifikasi) dan body
 * tanpa `aktif` mengaktifkan kembali pendaftar yang dinonaktifkan.
 */
export const statusUbahPendaftar = (
   body: { finalisasi_data?: IyaTidak | ""; aktif?: IyaTidak | "" },
   current: { finalisasi_data: IyaTidak; aktif: IyaTidak },
): { finalisasi_data: IyaTidak; aktif: IyaTidak } => ({
   finalisasi_data: body.finalisasi_data || current.finalisasi_data,
   aktif: body.aktif || current.aktif,
});

/** Pendaftar yang NIM-nya dibatalkan (pengunduran diri) tetap nonaktif; aktivasi ulang ditolak. */
export const tolakAktivasiUlang = (p: { aktifBaru: IyaTidak; aktifLama: IyaTidak; nimDibatalkan: boolean }): string | null =>
   p.nimDibatalkan && p.aktifLama === "TIDAK" && p.aktifBaru === "IYA" ? "Pendaftar dengan NIM yang dibatalkan tidak dapat diaktifkan kembali." : null;

/** Meta error P2002 menunjuk unik akun+periode (`pendaftar_auth_user_periode_unique`), bukan kode pendaftar atau NIK. */
export const konflikAkunPeriode = (meta: unknown): boolean => {
   const teks = JSON.stringify(meta ?? {});
   return teks.includes("pendaftar_auth_user_periode_unique") || teks.includes("id_auth_user");
};

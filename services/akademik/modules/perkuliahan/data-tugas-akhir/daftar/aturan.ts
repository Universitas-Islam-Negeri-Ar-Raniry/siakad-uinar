import type { IyaTidak } from "../../../../../types/iya_tidak";

export type Keputusan = "SETUJU" | "TOLAK" | "BATAL";

export type HasilKeputusan = { nilai: IyaTidak; catatan: string | null };

/** Keputusan yang tampil di layar pemeriksa. Bila di database sudah berbeda, keputusan baru tidak boleh menimpanya. */
export type KeputusanDilihat = { nilai: IyaTidak | null; catatan: string | null };

/** `diperbarui` (ISO) ikut dicocokkan karena mahasiswa bisa mengubah isi catatan tanpa mengubah statusnya. */
export type BimbinganDilihat = KeputusanDilihat & { diperbarui: string | null };

/**
 * TIDAK dengan catatan berarti ditolak, TIDAK tanpa catatan berarti menunggu diperiksa.
 * Karena itu penolakan wajib punya catatan; null bila catatannya kosong.
 */
export const bacaKeputusan = (keputusan: Keputusan, catatan?: string | null): HasilKeputusan | null => {
   if (keputusan !== "TOLAK") {
      return { nilai: keputusan === "SETUJU" ? "IYA" : "TIDAK", catatan: null };
   }

   const alasan = catatan?.trim();

   return alasan ? { nilai: "TIDAK", catatan: alasan } : null;
};

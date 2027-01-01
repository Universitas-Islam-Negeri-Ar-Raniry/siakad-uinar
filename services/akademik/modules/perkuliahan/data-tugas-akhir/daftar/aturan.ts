import type { IyaTidak } from "../../../../../types/iya_tidak";

export type Keputusan = "SETUJU" | "TOLAK" | "BATAL";

export type HasilKeputusan = { nilai: IyaTidak; catatan: string | null };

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

import type { QueryClient } from "@tanstack/react-query";
import { endpoint } from "../../../utils";

/**
 * Setelah verifikasi pas foto: muat ulang daftar pendaftar dan detail pendaftar itu.
 * Kunci query detail adalah `/pendaftar/:id`, yang tidak cocok dengan prefiks `["/pendaftar"]`.
 */
export const invalidasiSetelahVerifikasiFoto = async (qc: QueryClient, id: string) => {
   await Promise.all([qc.invalidateQueries({ queryKey: [endpoint] }), qc.invalidateQueries({ queryKey: [`${endpoint}/${id}`] })]);
};

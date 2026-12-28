import { useGetQuery } from "@/hooks/use-get-query";
import { useMemo } from "react";
import { tarifFormulirEndpoint, type TarifFormulirRow } from "../../../utils";

/** Query key yang dimuat ulang setelah tambah/ubah/hapus tarif formulir. */
export const tarifFormulirRefetchQuery = [[tarifFormulirEndpoint]];

/**
 * Daftar tarif formulir satu periode pendaftaran. Dipakai tabel dan dialog; query key yang sama
 * membuat TanStack Query hanya mengirim satu request.
 */
export function useTarifFormulir(idPeriodePendaftaran: string) {
   const { results, total, isLoading } = useGetQuery<TarifFormulirRow>({
      endpoint: tarifFormulirEndpoint,
      params: { id_periode_pendaftaran: idPeriodePendaftaran },
      usePagination: false,
      enabled: Boolean(idPeriodePendaftaran),
   });

   /** `id_jenis_program_periode_pendaftaran` yang sudah memiliki tarif. */
   const usedIds = useMemo(() => results.map((item) => item.id_jenis_program_periode_pendaftaran), [results]);

   return { results, total, isLoading, usedIds };
}

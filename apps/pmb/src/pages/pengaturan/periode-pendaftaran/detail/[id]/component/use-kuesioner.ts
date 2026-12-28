import { useGetQuery } from "@/hooks/use-get-query";
import { kuesionerPendaftaranEndpoint, type KuesionerPendaftaranRow } from "../../../utils";

/** Query key yang dimuat ulang setelah tambah/ubah/hapus kuesioner pendaftaran. */
export const kuesionerRefetchQuery = [[kuesionerPendaftaranEndpoint]];

/**
 * Daftar kuesioner satu periode pendaftaran. Dipakai tabel dan dialog; query key yang sama
 * membuat TanStack Query hanya mengirim satu request.
 */
export function useKuesioner(idPeriodePendaftaran: string) {
   const { results, total, isLoading } = useGetQuery<KuesionerPendaftaranRow>({
      endpoint: kuesionerPendaftaranEndpoint,
      params: { id_periode_pendaftaran: idPeriodePendaftaran },
      usePagination: false,
      enabled: Boolean(idPeriodePendaftaran),
   });

   return { results, total, isLoading };
}

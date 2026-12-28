import { useGetQuery } from "@/hooks/use-get-query";
import { syaratPendaftaranEndpoint, type SyaratPendaftaranRow } from "../../../utils";

/** Query key yang dimuat ulang setelah tambah/ubah/hapus syarat pendaftaran. */
export const syaratPendaftaranRefetchQuery = [[syaratPendaftaranEndpoint]];

/**
 * Daftar syarat pendaftaran satu periode pendaftaran. Dipakai tabel dan dialog; query key yang sama
 * membuat TanStack Query hanya mengirim satu request.
 */
export function useSyaratPendaftaran(idPeriodePendaftaran: string) {
   const { results, total, isLoading } = useGetQuery<SyaratPendaftaranRow>({
      endpoint: syaratPendaftaranEndpoint,
      params: { id_periode_pendaftaran: idPeriodePendaftaran },
      usePagination: false,
      enabled: Boolean(idPeriodePendaftaran),
   });

   return { results, total, isLoading };
}

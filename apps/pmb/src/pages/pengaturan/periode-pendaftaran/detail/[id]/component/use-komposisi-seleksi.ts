import { useGetQuery } from "@/hooks/use-get-query";
import { komposisiSeleksiPendaftaranEndpoint, type KomposisiSeleksiPendaftaranRow } from "../../../utils";

/** Query key yang dimuat ulang setelah tambah/ubah/hapus komposisi seleksi. */
export const komposisiSeleksiRefetchQuery = [[komposisiSeleksiPendaftaranEndpoint]];

/**
 * Daftar komposisi seleksi satu periode pendaftaran. Dipakai tabel dan dialog; query key yang sama
 * membuat TanStack Query hanya mengirim satu request.
 */
export function useKomposisiSeleksi(idPeriodePendaftaran: string) {
   const { results, total, isLoading } = useGetQuery<KomposisiSeleksiPendaftaranRow>({
      endpoint: komposisiSeleksiPendaftaranEndpoint,
      params: { id_periode_pendaftaran: idPeriodePendaftaran },
      usePagination: false,
      enabled: Boolean(idPeriodePendaftaran),
   });

   return { results, total, isLoading };
}

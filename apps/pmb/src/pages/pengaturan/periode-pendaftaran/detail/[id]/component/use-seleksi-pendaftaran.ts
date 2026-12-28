import { useGetQuery } from "@/hooks/use-get-query";
import { seleksiPendaftaranEndpoint, type SeleksiPendaftaranRow } from "../../../utils";

/** Query key yang dimuat ulang setelah tambah/ubah/hapus tahapan seleksi. */
export const seleksiPendaftaranRefetchQuery = [[seleksiPendaftaranEndpoint]];

/**
 * Daftar tahapan seleksi satu periode pendaftaran. Dipakai tabel dan dialog; query key yang sama
 * membuat TanStack Query hanya mengirim satu request.
 */
export function useSeleksiPendaftaran(idPeriodePendaftaran: string) {
   return useGetQuery<SeleksiPendaftaranRow>({
      endpoint: seleksiPendaftaranEndpoint,
      params: { id_periode_pendaftaran: idPeriodePendaftaran },
      usePagination: false,
      enabled: Boolean(idPeriodePendaftaran),
   });
}

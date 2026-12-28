import { useGetQuery } from "@/hooks/use-get-query";
import { jadwalSeleksiPendaftaranEndpoint, seleksiPendaftaranEndpoint, type JadwalSeleksiPendaftaranRow } from "../../../utils";

/** Query key yang dimuat ulang setelah tambah/ubah/hapus jadwal; jumlah jadwal di tab Seleksi Pendaftaran ikut berubah. */
export const jadwalSeleksiRefetchQuery = [[jadwalSeleksiPendaftaranEndpoint], [seleksiPendaftaranEndpoint]];

/** Daftar jadwal seleksi satu periode pendaftaran (semua jenis program). */
export function useJadwalSeleksi(idPeriodePendaftaran: string) {
   return useGetQuery<JadwalSeleksiPendaftaranRow>({
      endpoint: jadwalSeleksiPendaftaranEndpoint,
      params: { id_periode_pendaftaran: idPeriodePendaftaran },
      usePagination: false,
      enabled: Boolean(idPeriodePendaftaran),
   });
}

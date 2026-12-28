import { useGetQuery } from "@/hooks/use-get-query";
import { useMemo } from "react";
import { endpoint, jenisProgramEndpoint, type JenisProgramRow } from "../../../utils";

/** Query key yang dimuat ulang setelah tambah/ubah/hapus: daftar jenis program dan detail periode. */
export const jenisProgramRefetchQuery = (idPeriodePendaftaran: string) => [[jenisProgramEndpoint], [`${endpoint}/${idPeriodePendaftaran}`]];

/**
 * Daftar jenis program satu periode pendaftaran. Dipakai tabel dan dialog; query key yang sama
 * membuat TanStack Query hanya mengirim satu request.
 */
export function useJenisProgram(idPeriodePendaftaran: string) {
   const { results, total, isLoading } = useGetQuery<JenisProgramRow>({
      endpoint: jenisProgramEndpoint,
      params: { id_periode_pendaftaran: idPeriodePendaftaran },
      usePagination: false,
      enabled: Boolean(idPeriodePendaftaran),
   });

   const usedIds = useMemo(() => results.map((item) => item.id_jenis_program), [results]);

   return { results, total, isLoading, usedIds };
}

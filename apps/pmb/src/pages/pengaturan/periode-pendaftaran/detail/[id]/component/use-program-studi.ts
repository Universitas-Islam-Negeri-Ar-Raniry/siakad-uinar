import { useGetQuery } from "@/hooks/use-get-query";
import { programStudiEndpoint, type ProgramStudiPendaftaranRow } from "../../../utils";

/** Query key yang dimuat ulang setelah tambah/ubah/hapus program studi. */
export const programStudiRefetchQuery = [[programStudiEndpoint]];

/** Daftar program studi yang dibuka pada satu periode pendaftaran. */
export function useProgramStudi(idPeriodePendaftaran: string) {
   return useGetQuery<ProgramStudiPendaftaranRow>({
      endpoint: programStudiEndpoint,
      params: { id_periode_pendaftaran: idPeriodePendaftaran },
      usePagination: false,
      enabled: Boolean(idPeriodePendaftaran),
   });
}

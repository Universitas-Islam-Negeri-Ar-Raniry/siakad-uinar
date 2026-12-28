import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { ringkasanEndpoint, type Params, type Ringkasan } from "../utils";

/** Jumlah pendaftar per status untuk cakupan periode + prodi. */
export function useRingkasan(params: Params) {
   return useGetQueryDetail<Ringkasan>({
      endpoint: ringkasanEndpoint,
      params: { id_periode_pendaftaran: params.id_periode_pendaftaran, id_program_studi: params.id_program_studi },
      options: { retry: false },
   });
}

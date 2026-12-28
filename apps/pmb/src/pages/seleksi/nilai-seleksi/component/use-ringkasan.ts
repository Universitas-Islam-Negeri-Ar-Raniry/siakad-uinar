import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { paramsRingkasan, ringkasanEndpoint, type Params, type RingkasanNilai } from "../utils";

/** Jumlah peserta per status nilai untuk cakupan filter. */
export function useRingkasan(params: Params) {
   return useGetQueryDetail<RingkasanNilai>({
      endpoint: ringkasanEndpoint,
      params: paramsRingkasan(params),
      options: { retry: false },
   });
}

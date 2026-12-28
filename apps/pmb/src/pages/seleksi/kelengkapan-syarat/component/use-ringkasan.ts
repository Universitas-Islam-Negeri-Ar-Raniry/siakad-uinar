import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { paramsRingkasan, ringkasanEndpoint, type Params, type RingkasanKelengkapan } from "../utils";

/** Jumlah pendaftar per status dan item kurang untuk cakupan filter. */
export function useRingkasan(params: Params) {
   return useGetQueryDetail<RingkasanKelengkapan>({
      endpoint: ringkasanEndpoint,
      params: paramsRingkasan(params),
      options: { retry: false },
   });
}

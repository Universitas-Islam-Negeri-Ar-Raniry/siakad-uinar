import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { paramsRingkasan, ringkasanEndpoint, type Params, type RingkasanSyarat } from "../utils";

/** Jumlah pendaftar per status syarat untuk cakupan filter. */
export function useRingkasan(params: Params) {
   return useGetQueryDetail<RingkasanSyarat>({
      endpoint: ringkasanEndpoint,
      params: paramsRingkasan(params),
      options: { retry: false },
   });
}

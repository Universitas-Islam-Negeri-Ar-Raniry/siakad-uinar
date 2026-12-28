import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { paramsRingkasan, ringkasanEndpoint, type Params, type RingkasanPengisian } from "../utils";

/** Jumlah jadwal per status pengisian untuk cakupan filter. */
export function useRingkasan(params: Params) {
   return useGetQueryDetail<RingkasanPengisian>({
      endpoint: ringkasanEndpoint,
      params: paramsRingkasan(params),
      options: { retry: false },
   });
}

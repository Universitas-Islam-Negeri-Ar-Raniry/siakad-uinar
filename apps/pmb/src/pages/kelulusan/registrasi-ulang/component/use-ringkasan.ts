import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { paramsRingkasan, ringkasanEndpoint, type Params, type RingkasanRegistrasi } from "../utils";

/** Jumlah pendaftar diterima per status daftar ulang untuk cakupan filter. */
export function useRingkasan(params: Params) {
   return useGetQueryDetail<RingkasanRegistrasi>({
      endpoint: ringkasanEndpoint,
      params: paramsRingkasan(params),
      options: { retry: false },
   });
}

import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { paramsRingkasan, ringkasanEndpoint, type Params, type RingkasanRekomendasi } from "../utils";

/** Jumlah rekomendasi untuk filter; rincian kuota per prodi hanya bila satu jenis program dipilih. */
export function useRingkasan(params: Params) {
   const { content, ...rest } = useGetQueryDetail<RingkasanRekomendasi>({
      endpoint: ringkasanEndpoint,
      params: paramsRingkasan(params),
      forceEnable: true,
      // Tanpa data sebelumnya: status kunci dan kuota jenis program lama tidak boleh tampil untuk jenis program baru.
      options: { retry: false, placeholderData: undefined },
   });
   return { ...rest, data: content && "peserta" in content ? content : undefined };
}

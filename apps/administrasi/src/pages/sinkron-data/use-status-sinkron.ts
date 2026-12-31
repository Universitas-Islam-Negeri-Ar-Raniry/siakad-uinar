import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import type { ApiError } from "@/hooks/apiClient";
import type { SyncJob } from "./sync-job";

/** Status per path, misalnya "/sekolah" atau "/referensi/agama". */
type SemuaStatus = Record<string, SyncJob | undefined>;

const ENDPOINT = "/sinkron-data";
const JEDA_POLLING = 3000;
const JEDA_SETELAH_GAGAL = 15_000;

/**
 * Satu permintaan untuk status semua sinkronisasi. Permintaan per kartu melewati batas 50 per menit.
 * Panggil sekali per halaman, lalu bagikan hasilnya ke tiap kartu.
 */
export const useStatusSinkron = () => {
   const { content, isLoading, error, refetch } = useGetQueryDetail<SemuaStatus>({
      endpoint: ENDPOINT,
      forceEnable: true,
      options: {
         // 429 tidak dicoba ulang: percobaan ulang ikut memakai jatah permintaan.
         retry: (jumlahGagal, galat) => (galat as Partial<ApiError> | null)?.status !== 429 && jumlahGagal < 2,
         // Polling hanya saat ada sinkronisasi yang menunggu worker atau sedang berjalan.
         refetchInterval: (query) => {
            if (query.state.status === "error") return JEDA_SETELAH_GAGAL;

            const berjalan = Object.values(query.state.data?.data ?? {}).some(
               (job) => job?.status === "queued" || job?.status === "processing",
            );
            return berjalan ? JEDA_POLLING : false;
         },
      },
   });

   return {
      /** `endpoint` lengkap seperti di sync-config.ts, misalnya "/sinkron-data/sekolah". */
      statusUntuk: (endpoint: string): Partial<SyncJob> => content[endpoint.slice(ENDPOINT.length)] ?? {},
      adaData: Object.keys(content).length > 0,
      isLoading,
      error,
      refetch,
   };
};

import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import type { SyncJob } from "./sync-job";

export const useStatusSinkron = (endpoint: string) =>
   useGetQueryDetail<Partial<SyncJob>>({
      endpoint,
      forceEnable: true,
      options: {
         // Polling hanya saat sinkronisasi menunggu worker atau sedang berjalan.
         refetchInterval: (query) => {
            const current = query.state.data?.data.status;
            return current === "queued" || current === "processing" ? 3000 : false;
         },
      },
   });

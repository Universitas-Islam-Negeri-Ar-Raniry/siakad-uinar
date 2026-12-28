import { QueryClient } from "@tanstack/react-query";
import { HttpError } from "@/lib/api/fetcher";

const MAKS_RETRY = 3;

/** Galat 4xx tidak akan berubah dengan mencoba ulang; hanya galat jaringan/5xx yang di-retry. */
export function shouldRetry(failureCount: number, error: unknown): boolean {
   if (error instanceof HttpError && error.status < 500) return false;
   return failureCount < MAKS_RETRY;
}

export const queryClient = new QueryClient({
   defaultOptions: {
      queries: {
         refetchOnWindowFocus: false,
         staleTime: 1000 * 60,
         gcTime: 1000 * 60 * 5,
         retry: shouldRetry,
      },
   },
});

import { useState } from "react";
import { useApiQuery } from "./use-api-query";
import { toast } from "sonner";

const DEFAULT_PAGE_SIZE = 25;

interface UseGetQueryProps {
   endpoint: string;
   params?: Record<string, string>;
   usePagination?: boolean;
   enabled?: boolean;
   /** Jumlah baris per halaman saat pertama dimuat. */
   initialPageSize?: number;
}

export function useGetQuery<T = Record<string, unknown>>(input: string | UseGetQueryProps) {
   const { endpoint, params, usePagination = true, enabled = true, initialPageSize = DEFAULT_PAGE_SIZE } = typeof input === "string" ? ({ endpoint: input } as UseGetQueryProps) : input;

   const [page, setPage] = useState(0);
   const [pageSize, setPageSize] = useState(initialPageSize);

   // Filter/pencarian berubah → kembali ke halaman pertama. Dibandingkan berdasarkan isi
   // (bukan referensi objek) dan disesuaikan saat render agar tidak ada request ke halaman lama.
   const paramsKey = JSON.stringify(params ?? {});
   const [prevParamsKey, setPrevParamsKey] = useState(paramsKey);

   if (paramsKey !== prevParamsKey) {
      setPrevParamsKey(paramsKey);
      setPage(0);
   }

   const { data, isLoading, error, refetch } = useApiQuery<{ success: boolean; message?: string; data: T[]; total: number }>({
      url: endpoint,
      params: usePagination ? { ...params, limit: String(pageSize), page: String(page) } : (params ?? {}),
      options: { enabled },
   });

   if (data?.success && data?.message) {
      toast.success(data.message);
   }

   const results = Array.isArray(data?.data) ? data.data : ([] as T[]);
   const total = data?.total || 0;

   return { results, total, isLoading, error, refetch, page, setPage, pageSize, setPageSize };
}

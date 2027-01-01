import { useState } from "react";
import { useApiQuery } from "./use-api-query";
import { toast } from "sonner";

const DEFAULT_PAGE_SIZE = 25;

interface UseGetQueryProps {
   endpoint: string;
   params?: Record<string, string>;
   usePagination?: boolean;
   enabled?: boolean;
}

export function useGetQuery<T = Record<string, unknown>>(input: string | UseGetQueryProps) {
   const { endpoint, params, usePagination = true, enabled = true } = typeof input === "string" ? { endpoint: input } : input;

   const [page, setPage] = useState(0);
   const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);

   // Hasil filter baru bisa lebih sedikit, jadi halaman yang sedang dibuka belum tentu ada.
   const filter = JSON.stringify(params ?? {});
   const [filterLama, setFilterLama] = useState(filter);

   if (filter !== filterLama) {
      setFilterLama(filter);
      setPage(0);
   }

   const { data, isLoading, isSuccess } = useApiQuery<{ success: boolean; message?: string; data: T[]; total: number }>({
      url: endpoint,
      params: usePagination ? { ...params, limit: String(pageSize), page: String(page) } : (params ?? {}),
      options: { enabled },
   });

   if (data?.success && data?.message) {
      toast.success(data.message);
   }

   const results = Array.isArray(data?.data) ? data.data : ([] as T[]);
   const total = data?.total || 0;

   return { results, total, isLoading, isSuccess, page, setPage, pageSize, setPageSize };
}

import { keepPreviousData, type UseQueryOptions } from "@tanstack/react-query";
import { useApiQuery } from "./use-api-query";

type Props<T> = {
   endpoint: string;
   id?: string | number;
   params?: Record<string, string>;
   options?: Omit<UseQueryOptions<{ data: T }, unknown, { data: T }>, "queryKey" | "queryFn">;
   forceEnable?: boolean;
};

export const useGetQueryDetail = <T = unknown>({ endpoint, id, params, options, forceEnable = false }: Props<T>) => {
   const url = id ? `${endpoint}/${id}` : endpoint;

   const enabled = forceEnable || !!id || Object.keys(params ?? {}).length > 0;

   const { data, isLoading, isFetching, error, refetch } = useApiQuery<{ data: T }>({
      url,
      options: {
         enabled,
         placeholderData: keepPreviousData,
         ...options,
      },
      params: { ...params },
   });

   return { content: (data?.data ?? {}) as T, isLoading, isFetching, error, refetch };
};

import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import { apiClient } from "./apiClient";
import { buildQuery } from "./buildQuery";
import keycloak from "../middleware/keycloak";

type OptionsType<TData, TError> = Omit<UseQueryOptions<TData, TError, TData>, "queryKey" | "queryFn">;

export function useApiQuery<TData = unknown, TError = unknown>({
   url,
   params,
   queryKey,
   options,
}: {
   url: string;
   params?: Record<string, unknown>;
   queryKey?: unknown[];
   options?: OptionsType<TData, TError>;
}) {
   const queryString = buildQuery(params);

   const query = useQuery({
      queryKey: queryKey ?? [url, queryString, keycloak.token],

      queryFn: () => apiClient<TData>(`${url}${queryString}`),

      enabled: !!keycloak.token,

      retry: 2,
      retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 5000),

      ...options,
   });

   return query;
}

import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import { apiClient } from "./apiClient";
import { buildQuery } from "./buildQuery";
import keycloak from "@/middleware/keycloak";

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

   // Boneyard build mode renders children before data loads; suspending makes the
   // skeleton capture wait for real data instead of crashing on an empty response.
   // `suspense` is runtime-only in TanStack v5 (useSuspenseQuery owns the type), hence the cast.
   const isBoneyardBuild = typeof window !== "undefined" && (window as { __BONEYARD_BUILD?: boolean }).__BONEYARD_BUILD === true;
   // Suspense mengabaikan `enabled: false` (tetap fetch), jadi query nonaktif tidak boleh ikut suspend.
   const isEnabled = options?.enabled ?? !!keycloak.token;

   const query = useQuery({
      queryKey: queryKey ?? [url, queryString, keycloak.token],

      queryFn: () => apiClient<TData>(`${url}${queryString}`),

      enabled: !!keycloak.token,

      retry: 2,
      retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 5000),

      ...options,

      suspense: isBoneyardBuild && isEnabled !== false,
   } as UseQueryOptions<TData, TError, TData>);

   return query;
}

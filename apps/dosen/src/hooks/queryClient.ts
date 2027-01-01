import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
   defaultOptions: {
      queries: {
         refetchOnWindowFocus: false,
         staleTime: 1000 * 60,
         gcTime: 1000 * 60 * 5,
      },
   },
});

declare global {
   var __TANSTACK_QUERY_CLIENT__: import("@tanstack/query-core").QueryClient;
}

globalThis.__TANSTACK_QUERY_CLIENT__ = queryClient;

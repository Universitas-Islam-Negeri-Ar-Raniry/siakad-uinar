import { gooeyToast } from "@/components/ui/goey-toaster";
import keycloak from "@/middleware/keycloak";
import { headerKonten } from "./header-konten";
import { toast } from "sonner";

type RequestOptions = RequestInit & {
   retry?: number;
   skipAuth?: boolean;
   showToast?: boolean;
};

// Saat pengembangan, permintaan lewat proxy Vite (vite.config.ts). Di produksi tidak ada proxy itu.
const BASE_URL = import.meta.env.DEV ? "" : import.meta.env.VITE_API_ENDPOINT;

export type ApiError = {
   status: number;
   message: string;
   data?: unknown;
};

async function refreshTokenIfNeeded() {
   try {
      if (!keycloak.token) return;
      await keycloak.updateToken(30);
   } catch (err) {
      toast.error(`Token refresh failed : ${String(err)}`);
      keycloak.logout();
   }
}

async function parseResponseBody<T = unknown>(res: Response): Promise<T> {
   const contentType = res.headers.get("content-type");

   if (contentType?.includes("application/json")) {
      return (await res.json()) as T;
   }

   return (await res.text()) as T;
}

export async function apiClient<T = unknown>(url: string, options: RequestOptions = {}): Promise<T> {
   const { retry = 1, skipAuth = false, showToast = true, ...fetchOptions } = options;

   await refreshTokenIfNeeded();

   const headers: Record<string, string> = headerKonten(fetchOptions.body);

   if (fetchOptions.headers instanceof Headers) {
      fetchOptions.headers.forEach((value, key) => {
         headers[key] = value;
      });
   } else if (Array.isArray(fetchOptions.headers)) {
      fetchOptions.headers.forEach(([key, value]) => {
         headers[key] = value;
      });
   } else if (fetchOptions.headers) {
      Object.assign(headers, fetchOptions.headers);
   }

   if (!skipAuth && keycloak.token) {
      headers["Authorization"] = `Bearer ${keycloak.token}`;
   }

   const fullUrl = `${BASE_URL}${url}`;

   try {
      const res = await fetch(fullUrl, {
         ...fetchOptions,
         headers,
      });

      if (!res.ok) {
         if (retry > 0 && res.status >= 500) {
            return apiClient(url, { ...options, retry: retry - 1 });
         }

         const data = await parseResponseBody(res);

         const parsed = data as {
            message?: string;
            error?: string;
            messages?: { error?: string };
         };

         const error: ApiError = {
            status: res.status,
            message: parsed?.message || parsed?.error || parsed?.messages?.error || res.statusText || "Terjadi kesalahan",
            data,
         };

         if (showToast) {
            gooeyToast.error(String(error.status), {
               preset: "snappy",
               description: String(error.message),
               timing: {
                  displayDuration: 3000,
               },
            });
         }

         throw error;
      }

      return await parseResponseBody<T>(res);
   } catch (err: unknown) {
      // ✅ ganti any → unknown
      const error = err as Partial<ApiError>;

      if (retry > 0 && !error?.status) {
         return apiClient(url, { ...options, retry: retry - 1 });
      }

      if (!error?.status) {
         gooeyToast.error("Network error / tidak dapat terhubung ke server", {
            preset: "snappy",
            timing: {
               displayDuration: 3000,
            },
         });
      }

      throw err;
   }
}

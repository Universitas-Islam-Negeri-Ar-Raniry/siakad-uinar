import { apiClient } from "@/hooks/apiClient";
import type { Pengguna } from "@/lib/types/pengguna";
import { useQuery } from "@tanstack/react-query";
import { Loader2, ShieldCheck } from "lucide-react";
import * as React from "react";
import { AksesDitolak, AksesGagalDiperiksa } from "./akses-pesan";
import { statusAkses } from "./status-akses";
import { AuthContext, type AuthUser } from "./use-auth";

type AuthLoginResponse = {
   success: boolean;
   data?: Pengguna | null;
};

type AuthProviderProps = {
   value: { user: AuthUser };
   children: React.ReactNode;
};

const isAuthBypassed = () => import.meta.env.VITE_BYPASS_AUTH === "true";

export function AuthProvider({ value, children }: Readonly<AuthProviderProps>) {
   const { user } = value;

   const { isFetching, error, data, refetch } = useQuery({
      queryKey: ["auth", user.username],
      // Hasil pemeriksaan ditampilkan sebagai halaman, jadi toast galat tidak diperlukan.
      queryFn: () => apiClient<AuthLoginResponse>(`/auth/login/${user.username}`, { showToast: false }),
      retry: false,
      staleTime: Infinity,
   });

   const profile = data?.data ?? null;
   const akses = isAuthBypassed()
      ? "diizinkan"
      : statusAkses({
           isLoading: isFetching && !profile,
           error,
           moduleSlugs: profile?.pengguna_module_akses.map(({ module_slug }) => module_slug),
        });

   if (akses === "memuat") {
      return (
         <div className="flex min-h-screen items-center justify-center bg-linear-to-b from-background to-muted/40 p-6">
            <div className="w-full max-w-md rounded-2xl border bg-card p-8 text-center shadow-xl">
               <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <ShieldCheck className="size-6" />
               </div>
               <h1 className="text-lg font-semibold tracking-tight">Memeriksa Akses</h1>
               <p className="mt-2 text-sm text-muted-foreground">Sedang menghubungkan akun Anda ke layanan autentikasi...</p>
               <div className="mt-6 inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs text-muted-foreground">
                  <Loader2 className="size-3.5 animate-spin" />
                  Memproses login
               </div>
            </div>
         </div>
      );
   }

   if (akses === "ditolak") {
      return <AksesDitolak username={user.username} />;
   }

   if (akses === "gagal") {
      return <AksesGagalDiperiksa onRetry={() => void refetch()} />;
   }

   return <AuthContext.Provider value={{ user, profile }}>{children}</AuthContext.Provider>;
}

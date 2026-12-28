import { useApiQuery } from "@/hooks/use-api-query";
import type { ApiError } from "@/hooks/apiClient";
import { Loader2, ShieldCheck } from "lucide-react";
import * as React from "react";
import { toast } from "sonner";
import { AuthContext, type AuthUser } from "./use-auth";
import type { Pengguna } from "@/lib/types/pengguna";
import { keycloakLogout } from "./keycloak";

type AuthLoginResponse = {
   success: boolean;
   data?: Pengguna | null;
   errors?: { username?: string };
   message?: string;
};

type ModuleAkses = {
   module_slug: string;
};

type AuthProviderProps = {
   user: AuthUser;
   children: React.ReactNode;
};

const ALLOWED_MODULES = [
   "dashboard-dan-pelaporan",
   "spmi",
   "administrasi",
   "akademik",
   "akreditasi",
   "cbt",
   "keuangan",
   "kepegawaian",
   "pmb",
   "helpdesk",
   "karir",
   "bios",
   "litabmas",
   "kerjasama",
   "mbkm",
];

const isAuthBypassed = () => import.meta.env.VITE_BYPASS_AUTH === "true";

const MAHASISWA_PATH = "/mahasiswa";

export function AuthProvider({ user, children }: Readonly<AuthProviderProps>) {
   const { isLoading, error, data } = useApiQuery<AuthLoginResponse>({
      url: `/auth/login/${user.username}`,
      options: { enabled: !!user.username && !isAuthBypassed() },
   });

   const content = data?.data ?? null;
   const isMahasiswa = !isAuthBypassed() && content?.role_akses === "mahasiswa";

   React.useEffect(() => {
      if (isMahasiswa) {
         globalThis.location.replace(MAHASISWA_PATH);
      }
   }, [isMahasiswa]);

   React.useEffect(() => {
      if (isAuthBypassed() || isLoading) return;

      const loginError = error as ApiError | undefined;
      const isRejected =
         (data !== undefined && (data.success === false || data.data === null || data.data === undefined)) ||
         (loginError?.data !== undefined &&
            typeof loginError.data === "object" &&
            ((loginError.data as Partial<AuthLoginResponse>)?.success === false ||
               (loginError.data as Partial<AuthLoginResponse>)?.data === null));

      if (isRejected) {
         toast.error(data?.errors?.username ?? data?.message ?? loginError?.message ?? "Autentikasi gagal.");
         keycloakLogout();
      }
   }, [isLoading, error, data]);

   React.useEffect(() => {
      if (isAuthBypassed() || !content || isLoading || isMahasiswa) return;

      const { pengguna_module_akses } = content;
      if (!pengguna_module_akses) {
         return;
      }

      const allowedSet = new Set(ALLOWED_MODULES);
      const isMatch = pengguna_module_akses.some(({ module_slug }: ModuleAkses) => allowedSet.has(module_slug));

      if (!isMatch) {
         toast.error("Anda tidak memiliki akses ke modul yang diizinkan.");
         keycloakLogout();
      }
   }, [content, isLoading, isMahasiswa]);

   if ((isLoading && !isAuthBypassed()) || isMahasiswa) {
      return (
         <div className="flex min-h-screen items-center justify-center bg-linear-to-b from-background to-muted/40 p-6">
            <div className="w-full max-y-md rounded-2xl border bg-card p-8 text-center shadow-xl">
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

   return (
      <AuthContext.Provider value={{ user, profile: content, isLoadingProfile: isLoading && !isAuthBypassed() }}>
         {children}
      </AuthContext.Provider>
   );
}

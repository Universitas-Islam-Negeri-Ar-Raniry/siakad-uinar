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

type AuthProviderProps = {
   value: { user: AuthUser };
   children: React.ReactNode;
};

const REQUIRED_ROLE = "mahasiswa";
const LANDING_PATH = "/";

const isAuthBypassed = () => import.meta.env.VITE_BYPASS_AUTH === "true";

export function AuthProvider({ value, children }: Readonly<AuthProviderProps>) {
   const { user } = value;

   const { isLoading, error, data } = useApiQuery<AuthLoginResponse>({
      url: `/auth/login/${user.username}`,
      options: { enabled: !!user.username },
   });

   const content = data?.data ?? null;

   const isRoleForbidden = (error as ApiError | undefined)?.status === 403;
   const isMahasiswa = isAuthBypassed() || content?.role_akses === REQUIRED_ROLE;
   const isWrongRole = !isAuthBypassed() && !isLoading && (isRoleForbidden || (!!content && !isMahasiswa));

   React.useEffect(() => {
      if (isAuthBypassed() || isLoading) return;

      if (isWrongRole) {
         toast.error("Akses ditolak. Halaman ini hanya untuk mahasiswa.");
         globalThis.location.replace(LANDING_PATH);
         return;
      }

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
   }, [isLoading, error, data, isWrongRole]);

   if (!isAuthBypassed() && (isLoading || !isMahasiswa)) {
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

   return (
      <AuthContext.Provider value={{ user, profile: content, isLoadingProfile: isLoading && !isAuthBypassed() }}>
         {children}
      </AuthContext.Provider>
   );
}

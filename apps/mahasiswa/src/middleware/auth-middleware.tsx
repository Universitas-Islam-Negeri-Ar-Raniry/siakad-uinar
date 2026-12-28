import { AlertTriangle, Loader2, ShieldCheck } from "lucide-react";
import * as React from "react";
import keycloak from "./keycloak";
import { AuthProvider } from "./auth-context";
import type { AuthUser } from "./use-auth";

type AuthMiddlewareProps = {
   children: React.ReactNode;
};

const AUTH_ERROR_MESSAGE = "Autentikasi gagal. Silakan refresh halaman.";
const AUTH_USERNAME_MISSING_MESSAGE = "Username tidak ditemukan pada sesi login.";

function triggerLogin() {
   keycloak.login();
}

async function refreshTokenOrLogin() {
   try {
      await keycloak.updateToken(30);
   } catch {
      triggerLogin();
   }
}

async function initializeAuth() {
   const authenticated = await keycloak.init({
      onLoad: "login-required",
      pkceMethod: "S256",
      checkLoginIframe: false,
   });

   if (!authenticated) {
      triggerLogin();
      return false;
   }

   keycloak.onTokenExpired = () => {
      void refreshTokenOrLogin();
   };

   return true;
}

function getUserFromToken(): AuthUser | null {
   const tokenClaims = keycloak.tokenParsed as
      | {
           preferred_username?: string;
           name?: string;
           email?: string;
           picture?: string;
        }
      | undefined;

   const username = tokenClaims?.preferred_username?.trim();
   if (!username) {
      return null;
   }

   return {
      username,
      name: tokenClaims?.name ?? username,
      email: tokenClaims?.email ?? "",
      avatar: tokenClaims?.picture ?? "",
   };
}

export default function AuthMiddleware({ children }: Readonly<AuthMiddlewareProps>) {
   const bypassAuth = import.meta.env.VITE_BYPASS_AUTH === "true";

   const mockUser: AuthUser | null = bypassAuth
      ? {
           username: import.meta.env.VITE_DEV_MAHASISWA_NIM ?? "mahasiswa-dev",
           name: "Mahasiswa Development",
           email: "",
           avatar: "",
        }
      : null;

   const [isAuthReady, setIsAuthReady] = React.useState(bypassAuth);
   const [authError, setAuthError] = React.useState<string | null>(null);
   const [authUser, setAuthUser] = React.useState<AuthUser | null>(mockUser);

   React.useEffect(() => {
      if (bypassAuth) {
         return;
      }

      let isMounted = true;

      const runAuth = async () => {
         try {
            const ready = await initializeAuth();
            if (isMounted && ready) {
               const user = getUserFromToken();
               if (!user) {
                  setAuthError(AUTH_USERNAME_MISSING_MESSAGE);
                  return;
               }
               setAuthUser(user);
               setIsAuthReady(true);
            }
         } catch (error: unknown) {
            console.error("Keycloak initialization failed:", error);
            if (isMounted) {
               setAuthError(AUTH_ERROR_MESSAGE);
            }
         }
      };

      void runAuth();

      return () => {
         isMounted = false;
      };
   }, [bypassAuth]);

   if (authError) {
      return (
         <div className="flex min-h-screen items-center justify-center bg-linear-to-b from-background to-muted/40 p-6">
            <div className="w-full max-w-md rounded-2xl border border-destructive/20 bg-card p-8 text-center shadow-xl">
               <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-destructive/10 text-destructive">
                  <AlertTriangle className="size-6" />
               </div>
               <h1 className="text-lg font-semibold tracking-tight">Autentikasi Bermasalah</h1>
               <p className="mt-2 text-sm text-muted-foreground">{authError}</p>
               <button
                  type="button"
                  onClick={() => globalThis.location.reload()}
                  className="mt-6 inline-flex h-10 items-center justify-center rounded-md bg-destructive px-4 text-sm font-medium text-destructive-foreground transition-opacity hover:opacity-90"
               >
                  Coba Lagi
               </button>
            </div>
         </div>
      );
   }

   if (!isAuthReady) {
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

   if (!authUser) {
      return null;
   }

   return <AuthProvider value={{ user: authUser }}>{children}</AuthProvider>;
}

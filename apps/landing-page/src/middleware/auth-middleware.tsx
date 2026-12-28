import { AlertTriangle, Loader2, ShieldCheck } from "lucide-react";
import * as React from "react";
import keycloak from "./keycloak";
import { AuthProvider } from "./auth-context";
import type { AuthUser } from "./use-auth";

const AUTH_ERROR_MESSAGE = "Autentikasi gagal. Silakan refresh halaman.";

async function initializeAuth(): Promise<AuthUser | null> {
   const authenticated = await keycloak.init({
      onLoad: "login-required",
      pkceMethod: "S256",
      checkLoginIframe: false,
   });

   if (!authenticated) {
      keycloak.login();
      return null;
   }

   keycloak.onTokenExpired = () => {
      keycloak.updateToken(30).catch(() => keycloak.login());
   };

   const tokenParsed = keycloak.tokenParsed as Record<string, unknown> | undefined;
   const idTokenParsed = keycloak.idTokenParsed as Record<string, unknown> | undefined;

   const username =
      (tokenParsed?.preferred_username as string) ||
      (idTokenParsed?.preferred_username as string) ||
      (tokenParsed?.username as string) ||
      "";

   const name = (tokenParsed?.name as string) || (idTokenParsed?.name as string) || undefined;
   const email = (tokenParsed?.email as string) || (idTokenParsed?.email as string) || undefined;

   if (!username) {
      throw new Error("Username tidak ditemukan pada token Keycloak");
   }

   return { username, name, email } satisfies AuthUser;
}

function AuthScreen({ error }: Readonly<{ error: string | null }>) {
   return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100 p-6">
         <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xl">
            <div
               className={`mx-auto mb-4 flex size-14 items-center justify-center rounded-full ${
                  error ? "bg-rose-50 text-rose-600" : "bg-blue-50 text-blue-700"
               }`}
            >
               {error ? <AlertTriangle className="size-6" /> : <ShieldCheck className="size-6" />}
            </div>
            <h1 className="text-lg font-semibold tracking-tight text-slate-800">
               {error ? "Autentikasi Bermasalah" : "Memeriksa Sesi Login"}
            </h1>
            <p className="mt-2 text-sm text-slate-500">{error ?? "Menghubungkan Anda ke layanan autentikasi UIN Ar-Raniry..."}</p>
            {error ? (
               <button
                  type="button"
                  onClick={() => globalThis.location.reload()}
                  className="mt-6 inline-flex h-10 items-center justify-center rounded-md bg-rose-600 px-4 text-sm font-medium text-white transition-opacity hover:opacity-90"
               >
                  Coba Lagi
               </button>
            ) : (
               <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-slate-200 px-3 py-1.5 text-xs text-slate-500">
                  <Loader2 className="size-3.5 animate-spin" />
                  Memproses login
               </div>
            )}
         </div>
      </div>
   );
}

export default function AuthMiddleware({ children }: Readonly<{ children: React.ReactNode }>) {
   const bypassAuth = import.meta.env.VITE_BYPASS_AUTH === "true";

   const [user, setUser] = React.useState<AuthUser | null>(bypassAuth ? { username: "bypass" } : null);
   const [isAuthReady, setIsAuthReady] = React.useState(bypassAuth);
   const [authError, setAuthError] = React.useState<string | null>(null);

   React.useEffect(() => {
      if (bypassAuth) {
         return;
      }

      let isMounted = true;

      initializeAuth()
         .then((authUser) => {
            if (authUser && isMounted) {
               setUser(authUser);
               setIsAuthReady(true);
            }
         })
         .catch((error: unknown) => {
            console.error("Keycloak initialization failed:", error);
            if (isMounted) {
               setAuthError(AUTH_ERROR_MESSAGE);
            }
         });

      return () => {
         isMounted = false;
      };
   }, [bypassAuth]);

   if (authError) {
      return <AuthScreen error={authError} />;
   }

   if (!isAuthReady || !user) {
      return <AuthScreen error={null} />;
   }

   return <AuthProvider user={user}>{children}</AuthProvider>;
}

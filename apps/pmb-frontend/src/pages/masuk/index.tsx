import { useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import AuthLayout from "@/components/auth/auth-layout";
import Field from "@/components/auth/field";
import FormAlert from "@/components/auth/form-alert";
import GoogleButton from "@/components/auth/google-button";
import Divider from "@/components/auth/divider";
import { amanRedirect, authClient, pesanErrorAuth, urlPortal, useSession } from "@/lib/auth-client";

export default function MasukPage() {
   const [params] = useSearchParams();
   const navigate = useNavigate();
   const redirect = amanRedirect(params.get("redirect"));
   const { data: session } = useSession();
   const [error, setError] = useState<string | null>(params.get("error") ? pesanErrorAuth({ code: params.get("error") ?? "" }) : null);
   const [loading, setLoading] = useState(false);

   if (session) return <Navigate to={redirect} replace />;

   async function submit(e: FormEvent<HTMLFormElement>) {
      e.preventDefault();
      const form = new FormData(e.currentTarget);
      setLoading(true);
      setError(null);
      try {
         const { error } = await authClient.signIn.email({
            email: String(form.get("email")),
            password: String(form.get("password")),
            callbackURL: urlPortal(`/verifikasi-email?redirect=${encodeURIComponent(redirect)}`),
         });
         if (error) return setError(pesanErrorAuth(error));
         navigate(redirect, { replace: true });
      } catch {
         setError("Koneksi gagal. Periksa internet Anda lalu coba lagi.");
      } finally {
         setLoading(false);
      }
   }

   return (
      <AuthLayout
         title="Masuk ke akun pendaftaran"
         description="Gunakan akun yang Anda buat saat mendaftar."
         footer={
            <>
               Belum punya akun?{" "}
               <Link to={`/buat-akun?redirect=${encodeURIComponent(redirect)}`} className="font-medium text-primary hover:underline">
                  Buat akun
               </Link>
            </>
         }
      >
         <GoogleButton redirect={redirect} onError={setError} />
         <Divider label="atau dengan email" />
         <form onSubmit={submit} className="space-y-4">
            <FormAlert message={error} />
            <Field label="Email" name="email" type="email" autoComplete="email" required />
            <Field label="Kata sandi" name="password" type="password" autoComplete="current-password" required />
            <div className="text-right text-sm">
               <Link to="/lupa-password" className="text-primary hover:underline">
                  Lupa kata sandi?
               </Link>
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
               {loading && <Spinner />}
               Masuk
            </Button>
         </form>
      </AuthLayout>
   );
}

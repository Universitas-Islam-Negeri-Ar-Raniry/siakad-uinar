import { useState, type FormEvent } from "react";
import { Link, Navigate, useSearchParams } from "react-router-dom";
import { MailCheckIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import AuthLayout from "@/components/auth/auth-layout";
import Field from "@/components/auth/field";
import FormAlert from "@/components/auth/form-alert";
import GoogleButton from "@/components/auth/google-button";
import Divider from "@/components/auth/divider";
import { amanRedirect, authClient, pesanErrorAuth, urlPortal, useSession } from "@/lib/auth-client";

export default function BuatAkunPage() {
   const [params] = useSearchParams();
   const redirect = amanRedirect(params.get("redirect"));
   const { data: session } = useSession();
   const [error, setError] = useState<string | null>(null);
   const [loading, setLoading] = useState(false);
   const [terkirimKe, setTerkirimKe] = useState<string | null>(null);

   if (session) return <Navigate to={redirect} replace />;

   async function submit(e: FormEvent<HTMLFormElement>) {
      e.preventDefault();
      const form = new FormData(e.currentTarget);
      const email = String(form.get("email"));
      const password = String(form.get("password"));
      if (password !== String(form.get("konfirmasi"))) return setError("Konfirmasi kata sandi tidak sama.");

      setLoading(true);
      setError(null);
      try {
         const { error } = await authClient.signUp.email({
            name: String(form.get("name")).trim(),
            email,
            password,
            callbackURL: urlPortal(`/verifikasi-email?redirect=${encodeURIComponent(redirect)}`),
         });
         if (error) return setError(pesanErrorAuth(error));
         setTerkirimKe(email);
      } catch {
         setError("Koneksi gagal. Periksa internet Anda lalu coba lagi.");
      } finally {
         setLoading(false);
      }
   }

   if (terkirimKe) {
      return (
         <AuthLayout title="Cek email Anda">
            <div className="space-y-4 text-sm">
               <MailCheckIcon className="size-10 text-primary" aria-hidden />
               <p>
                  Tautan verifikasi sudah dikirim ke <span className="font-semibold">{terkirimKe}</span>. Buka tautan itu untuk
                  mengaktifkan akun. Tautan berlaku 24 jam.
               </p>
               <p className="text-muted-foreground">Tidak menemukan email? Periksa folder spam, atau masuk lagi untuk mengirim ulang tautan.</p>
               <Button asChild variant="outline" className="w-full">
                  <Link to={`/masuk?redirect=${encodeURIComponent(redirect)}`}>Ke halaman masuk</Link>
               </Button>
            </div>
         </AuthLayout>
      );
   }

   return (
      <AuthLayout
         title="Buat akun pendaftaran"
         description="Akun dipakai untuk mengisi formulir dan memantau status pendaftaran."
         footer={
            <>
               Sudah punya akun?{" "}
               <Link to={`/masuk?redirect=${encodeURIComponent(redirect)}`} className="font-medium text-primary hover:underline">
                  Masuk
               </Link>
            </>
         }
      >
         <GoogleButton redirect={redirect} onError={setError} />
         <Divider label="atau dengan email" />
         <form onSubmit={submit} className="space-y-4">
            <FormAlert message={error} />
            <Field label="Nama lengkap" name="name" autoComplete="name" required maxLength={100} />
            <Field label="Email" name="email" type="email" autoComplete="email" required hint="Tautan verifikasi akan dikirim ke email ini." />
            <Field label="Kata sandi" name="password" type="password" autoComplete="new-password" required minLength={8} maxLength={128} hint="Minimal 8 karakter." />
            <Field label="Ulangi kata sandi" name="konfirmasi" type="password" autoComplete="new-password" required minLength={8} maxLength={128} />
            <Button type="submit" className="w-full" disabled={loading}>
               {loading && <Spinner />}
               Buat akun
            </Button>
         </form>
      </AuthLayout>
   );
}

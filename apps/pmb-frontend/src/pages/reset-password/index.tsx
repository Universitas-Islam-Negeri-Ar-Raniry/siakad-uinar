import { useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import AuthLayout from "@/components/auth/auth-layout";
import Field from "@/components/auth/field";
import FormAlert from "@/components/auth/form-alert";
import { authClient, pesanErrorAuth } from "@/lib/auth-client";

export default function ResetPasswordPage() {
   const [params] = useSearchParams();
   const token = params.get("token");
   const errorParam = params.get("error");
   const [error, setError] = useState<string | null>(null);
   const [selesai, setSelesai] = useState(false);
   const [loading, setLoading] = useState(false);

   async function submit(e: FormEvent<HTMLFormElement>) {
      e.preventDefault();
      const form = new FormData(e.currentTarget);
      const newPassword = String(form.get("password"));
      if (newPassword !== String(form.get("konfirmasi"))) return setError("Konfirmasi kata sandi tidak sama.");

      setLoading(true);
      setError(null);
      try {
         const { error } = await authClient.resetPassword({ newPassword, token: token ?? "" });
         if (error) return setError(pesanErrorAuth(error));
         setSelesai(true);
      } catch {
         setError("Koneksi gagal. Periksa internet Anda lalu coba lagi.");
      } finally {
         setLoading(false);
      }
   }

   const keMasuk = (
      <Button asChild className="w-full">
         <Link to="/masuk">Ke halaman masuk</Link>
      </Button>
   );

   if (errorParam || !token) {
      return (
         <AuthLayout title="Tautan tidak valid">
            <div className="space-y-4">
               <FormAlert message={pesanErrorAuth({ code: errorParam ?? "INVALID_TOKEN" })} />
               <Button asChild variant="outline" className="w-full">
                  <Link to="/lupa-password">Minta tautan baru</Link>
               </Button>
            </div>
         </AuthLayout>
      );
   }

   return (
      <AuthLayout title="Atur ulang kata sandi">
         {selesai ? (
            <div className="space-y-4">
               <FormAlert tone="success" message="Kata sandi berhasil diubah. Silakan masuk dengan kata sandi baru." />
               {keMasuk}
            </div>
         ) : (
            <form onSubmit={submit} className="space-y-4">
               <FormAlert message={error} />
               <Field label="Kata sandi baru" name="password" type="password" autoComplete="new-password" required minLength={8} maxLength={128} hint="Minimal 8 karakter." />
               <Field label="Ulangi kata sandi baru" name="konfirmasi" type="password" autoComplete="new-password" required minLength={8} maxLength={128} />
               <Button type="submit" className="w-full" disabled={loading}>
                  {loading && <Spinner />}
                  Simpan kata sandi
               </Button>
            </form>
         )}
      </AuthLayout>
   );
}

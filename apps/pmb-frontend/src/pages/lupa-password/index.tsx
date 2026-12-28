import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import AuthLayout from "@/components/auth/auth-layout";
import Field from "@/components/auth/field";
import FormAlert from "@/components/auth/form-alert";
import { authClient, pesanErrorAuth, urlPortal } from "@/lib/auth-client";

export default function LupaPasswordPage() {
   const [error, setError] = useState<string | null>(null);
   const [terkirim, setTerkirim] = useState(false);
   const [loading, setLoading] = useState(false);

   async function submit(e: FormEvent<HTMLFormElement>) {
      e.preventDefault();
      const form = new FormData(e.currentTarget);
      setLoading(true);
      setError(null);
      try {
         const { error } = await authClient.requestPasswordReset({
            email: String(form.get("email")),
            redirectTo: urlPortal("/reset-password"),
         });
         if (error) return setError(pesanErrorAuth(error));
         setTerkirim(true);
      } catch {
         setError("Koneksi gagal. Periksa internet Anda lalu coba lagi.");
      } finally {
         setLoading(false);
      }
   }

   return (
      <AuthLayout
         title="Lupa kata sandi"
         description="Masukkan email akun Anda. Kami kirim tautan untuk mengatur ulang kata sandi."
         footer={
            <Link to="/masuk" className="font-medium text-primary hover:underline">
               Kembali ke halaman masuk
            </Link>
         }
      >
         {terkirim ? (
            <FormAlert tone="success" message="Jika email terdaftar, tautan atur ulang kata sandi sudah dikirim. Tautan berlaku 1 jam." />
         ) : (
            <form onSubmit={submit} className="space-y-4">
               <FormAlert message={error} />
               <Field label="Email" name="email" type="email" autoComplete="email" required />
               <Button type="submit" className="w-full" disabled={loading}>
                  {loading && <Spinner />}
                  Kirim tautan
               </Button>
            </form>
         )}
      </AuthLayout>
   );
}

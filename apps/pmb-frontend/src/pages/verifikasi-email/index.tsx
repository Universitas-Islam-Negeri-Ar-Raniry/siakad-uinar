import { Link, useSearchParams } from "react-router-dom";
import { CheckCircle2Icon } from "lucide-react";
import { Button } from "@/components/ui/button";
import AuthLayout from "@/components/auth/auth-layout";
import FormAlert from "@/components/auth/form-alert";
import { amanRedirect, pesanErrorAuth } from "@/lib/auth-client";

/** Tujuan tautan verifikasi; server menambahkan ?error= bila token tidak valid/kedaluwarsa. */
export default function VerifikasiEmailPage() {
   const [params] = useSearchParams();
   const error = params.get("error");
   const redirect = amanRedirect(params.get("redirect"));

   if (error) {
      return (
         <AuthLayout title="Verifikasi gagal">
            <div className="space-y-4">
               <FormAlert message={pesanErrorAuth({ code: error })} />
               <p className="text-sm text-muted-foreground">Masuk dengan email dan kata sandi Anda untuk menerima tautan verifikasi baru.</p>
               <Button asChild className="w-full">
                  <Link to={`/masuk?redirect=${encodeURIComponent(redirect)}`}>Ke halaman masuk</Link>
               </Button>
            </div>
         </AuthLayout>
      );
   }

   return (
      <AuthLayout title="Email terverifikasi">
         <div className="space-y-4 text-sm">
            <CheckCircle2Icon className="size-10 text-primary" aria-hidden />
            <p>Akun Anda sudah aktif. Lanjutkan ke formulir pendaftaran.</p>
            <Button asChild className="w-full">
               <Link to={redirect}>Lanjutkan</Link>
            </Button>
         </div>
      </AuthLayout>
   );
}

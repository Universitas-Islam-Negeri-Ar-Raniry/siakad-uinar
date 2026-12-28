import { useState, type FormEvent } from "react";
import { BadgeCheckIcon, KeyRoundIcon, MailIcon, UserRoundIcon } from "lucide-react";
import PageContainer from "@/components/layout/page-container";
import PageHeader from "@/components/page-header";
import WajibMasuk from "@/components/pendaftaran/wajib-masuk";
import FormAlert from "@/components/auth/form-alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { authClient, pesanErrorAuth, useSession } from "@/lib/auth-client";

function Akun() {
   const { data: session, isPending } = useSession();
   const [galat, setGalat] = useState<string | null>(null);
   const [berhasil, setBerhasil] = useState(false);
   const [memuat, setMemuat] = useState(false);

   if (isPending) {
      return (
         <PageContainer className="py-10">
            <div className="h-8 w-48 animate-pulse rounded bg-muted" />
            <div className="mt-6 h-56 w-full animate-pulse rounded-2xl border bg-muted/40" />
         </PageContainer>
      );
   }
   if (!session) return null;

   const submit = async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const formElement = event.currentTarget;
      const form = new FormData(formElement);
      const lama = String(form.get("lama"));
      const baru = String(form.get("baru"));
      const konfirmasi = String(form.get("konfirmasi"));
      setGalat(null);
      setBerhasil(false);
      if (baru !== konfirmasi) {
         setGalat("Konfirmasi kata sandi baru tidak sama.");
         return;
      }
      setMemuat(true);
      try {
         const { error } = await authClient.changePassword({ currentPassword: lama, newPassword: baru, revokeOtherSessions: false });
         if (error) {
            setGalat(pesanErrorAuth(error));
            return;
         }
         formElement.reset();
         setBerhasil(true);
      } catch {
         setGalat("Koneksi gagal. Periksa internet Anda lalu coba lagi.");
      } finally {
         setMemuat(false);
      }
   };

   return (
      <>
         <PageHeader title="Pengaturan akun" description="Informasi akun dan keamanan kata sandi pendaftar." />
         <PageContainer className="grid gap-6 py-8 lg:grid-cols-[1fr_1.15fr]">
            <section className="h-fit rounded-2xl border p-5">
               <h2 className="font-semibold">Informasi akun</h2>
               <dl className="mt-5 space-y-4 text-sm">
                  <div className="flex items-start gap-3">
                     <UserRoundIcon className="mt-0.5 size-4 text-primary" aria-hidden />
                     <div><dt className="text-muted-foreground">Nama</dt><dd className="mt-1 font-medium">{session.user.name}</dd></div>
                  </div>
                  <div className="flex items-start gap-3">
                     <MailIcon className="mt-0.5 size-4 text-primary" aria-hidden />
                     <div><dt className="text-muted-foreground">Email</dt><dd className="mt-1 font-medium">{session.user.email}</dd></div>
                  </div>
                  <div className="flex items-start gap-3">
                     <BadgeCheckIcon className={`mt-0.5 size-4 ${session.user.emailVerified ? "text-primary" : "text-muted-foreground"}`} aria-hidden />
                     <div><dt className="text-muted-foreground">Verifikasi email</dt><dd className="mt-1 font-medium">{session.user.emailVerified ? "Sudah terverifikasi" : "Belum terverifikasi"}</dd></div>
                  </div>
               </dl>
            </section>

            <section className="rounded-2xl border p-5">
               <div className="flex items-center gap-2">
                  <KeyRoundIcon className="size-5 text-primary" aria-hidden />
                  <h2 className="font-semibold">Ganti kata sandi</h2>
               </div>
               <form className="mt-5 space-y-4" onSubmit={submit}>
                  <FormAlert message={galat} />
                  {berhasil && <FormAlert tone="success" message="Kata sandi berhasil diperbarui." />}
                  <div className="space-y-2">
                     <Label htmlFor="password-lama">Kata sandi saat ini</Label>
                     <Input id="password-lama" name="lama" type="password" autoComplete="current-password" required />
                  </div>
                  <div className="space-y-2">
                     <Label htmlFor="password-baru">Kata sandi baru</Label>
                     <Input id="password-baru" name="baru" type="password" autoComplete="new-password" required minLength={8} maxLength={128} />
                  </div>
                  <div className="space-y-2">
                     <Label htmlFor="password-konfirmasi">Ulangi kata sandi baru</Label>
                     <Input id="password-konfirmasi" name="konfirmasi" type="password" autoComplete="new-password" required minLength={8} maxLength={128} />
                  </div>
                  <Button type="submit" disabled={memuat}>
                     {memuat ? <Spinner /> : <KeyRoundIcon />}
                     Simpan kata sandi
                  </Button>
               </form>
            </section>
         </PageContainer>
      </>
   );
}

export default function AkunPage() {
   return <WajibMasuk><Akun /></WajibMasuk>;
}

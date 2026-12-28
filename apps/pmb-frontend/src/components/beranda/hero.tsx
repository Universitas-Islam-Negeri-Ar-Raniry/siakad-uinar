import { Link } from "react-router-dom";
import { ArrowRightIcon, CompassIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import PageContainer from "@/components/layout/page-container";
import { site } from "@/lib/content/site";

export default function Hero() {
   return (
      <section className="border-b bg-linear-to-b from-primary/10 to-background">
         <PageContainer className="grid items-center gap-10 py-14 sm:py-20 lg:grid-cols-[1fr_22rem]">
            <div>
               <p className="text-sm font-semibold text-primary">{site.institusi}</p>
               <h1 className="mt-3 text-4xl font-semibold tracking-tight text-balance sm:text-5xl">Portal Pendaftaran Mahasiswa Baru</h1>
               <p className="mt-4 max-w-xl text-lg text-muted-foreground">
                  Semua yang perlu kamu tahu sebelum mendaftar: program studi, jalur dan jadwal seleksi, biaya formulir, serta alur pendaftaran.
               </p>
               <div className="mt-8 flex flex-wrap gap-3">
                  <Button asChild size="lg">
                     <Link to="/jalur-seleksi">
                        Lihat jalur pendaftaran
                        <ArrowRightIcon data-icon="inline-end" aria-hidden />
                     </Link>
                  </Button>
                  <Button asChild size="lg" variant="outline">
                     <Link to="/program-studi">Lihat Program Studi</Link>
                  </Button>
               </div>
            </div>

            <Link
               to="/panduan"
               className="group rounded-2xl border bg-card p-6 shadow-sm transition hover:border-primary/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
               <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <CompassIcon className="size-5" aria-hidden />
               </span>
               <p className="mt-4 font-semibold">Baru pertama kali daftar?</p>
               <p className="mt-1 text-sm text-muted-foreground">Lima langkah dari buat akun sampai finalisasi atau daftar ulang.</p>
               <span className="mt-4 flex items-center gap-1 text-sm font-medium text-primary">
                  Lihat panduan
                  <ArrowRightIcon className="size-4 transition group-hover:translate-x-0.5" aria-hidden />
               </span>
            </Link>
         </PageContainer>
      </section>
   );
}

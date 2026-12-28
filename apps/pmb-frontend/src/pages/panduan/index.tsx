import { Link } from "react-router-dom";
import { CheckCircle2Icon } from "lucide-react";
import { Button } from "@/components/ui/button";
import PageContainer from "@/components/layout/page-container";
import PageHeader from "@/components/page-header";
import { dokumenDisiapkan, langkahJalurNasional, langkahPendaftaran } from "@/lib/content/panduan";

export default function PanduanPage() {
   return (
      <>
         <PageHeader
            title="Panduan pendaftaran"
            description="Ikuti tahapan pendaftaran sesuai jalur yang kamu pilih."
         />
         <PageContainer className="grid gap-10 py-10 lg:grid-cols-[1fr_20rem]">
            <div className="space-y-12">
               <section className="space-y-6">
                  <h2 className="text-xl font-semibold">Jalur mandiri</h2>
                  <ol className="relative space-y-8 border-l-2 border-primary/20 pl-8">
                     {langkahPendaftaran.map((l, i) => (
                        <li key={l.judul} className="relative">
                           <span className="absolute top-0 -left-[calc(2rem+1rem+1px)] flex size-8 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                              {i + 1}
                           </span>
                           <h3 className="font-semibold">{l.judul}</h3>
                           <p className="mt-1 text-muted-foreground">{l.deskripsi}</p>
                        </li>
                     ))}
                  </ol>
               </section>

               <section className="space-y-6">
                  <div className="space-y-2">
                     <h2 className="text-xl font-semibold">Jalur seleksi nasional</h2>
                     <p className="text-muted-foreground">
                        Untuk peserta yang dinyatakan lulus seleksi nasional. Data kelulusan diimpor oleh panitia, sehingga kamu tidak mengikuti seleksi di portal.
                     </p>
                  </div>
                  <ol className="relative space-y-8 border-l-2 border-primary/20 pl-8">
                     {langkahJalurNasional.map((l, i) => (
                        <li key={l.judul} className="relative">
                           <span className="absolute top-0 -left-[calc(2rem+1rem+1px)] flex size-8 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                              {i + 1}
                           </span>
                           <h3 className="font-semibold">{l.judul}</h3>
                           <p className="mt-1 text-muted-foreground">{l.deskripsi}</p>
                        </li>
                     ))}
                  </ol>
                  <Button asChild variant="outline">
                     <Link to="/daftar/klaim">Klaim data kelulusan</Link>
                  </Button>
               </section>
            </div>

            <aside className="h-fit space-y-4 rounded-2xl border p-5">
               <h2 className="font-semibold">Siapkan sebelum mendaftar</h2>
               <ul className="space-y-2">
                  {dokumenDisiapkan.map((d) => (
                     <li key={d} className="flex gap-2 text-sm">
                        <CheckCircle2Icon className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                        {d}
                     </li>
                  ))}
               </ul>
               <p className="text-sm text-muted-foreground">
                  Berkas diunggah setelah biodata dan pas foto dilengkapi. Jika periode pilihan memiliki tagihan formulir, tunggu status pembayaran diperbarui oleh sistem atau panitia sebelum mengunggah berkas.
               </p>
               <Button asChild className="w-full">
                  <Link to="/jalur-seleksi">Mulai daftar</Link>
               </Button>
            </aside>
         </PageContainer>
      </>
   );
}

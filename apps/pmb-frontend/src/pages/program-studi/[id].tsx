import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeftIcon, BriefcaseIcon, CalendarRangeIcon, GraduationCapIcon, MailIcon, PhoneIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import PageContainer from "@/components/layout/page-container";
import PageHeader from "@/components/page-header";
import AkreditasiBadge from "@/components/akreditasi-badge";
import NotFound from "@/components/not-found";
import QueryError from "@/components/query-error";
import StatusPeriodeBadge from "@/components/status-periode-badge";
import { useProdi } from "@/lib/api/prodi";
import { usePeriodeByProdi } from "@/lib/api/periode";
import { isUuid } from "@/lib/domain/prodi";
import { getStatusPeriode } from "@/lib/domain/periode";
import { formatTanggal } from "@/lib/domain/format";
import { site } from "@/lib/content/site";
import { sanitizeRichText } from "@/lib/sanitize";
import { setPageSeo } from "@/lib/seo";

function Bagian({ title, children }: { title: string; children: React.ReactNode }) {
   return (
      <section className="space-y-2">
         <h2 className="text-lg font-semibold">{title}</h2>
         {children}
      </section>
   );
}

function JalurProdi({ idProdi }: { idProdi: string }) {
   const { data = [], isPending, isError, refetch } = usePeriodeByProdi(idProdi);
   if (isPending) return <Skeleton className="h-24" />;
   if (isError) return <QueryError onRetry={() => refetch()} />;
   if (data.length === 0) return <p className="text-sm text-muted-foreground">Belum ada jalur yang dibuka untuk prodi ini.</p>;
   return (
      <ul className="divide-y rounded-2xl border">
         {data.map((p) => (
            <li key={p.id}>
               <Link to={`/jalur-seleksi/${p.id}`} className="flex flex-wrap items-center justify-between gap-2 p-4 hover:bg-muted/50">
                  <span>
                     <span className="font-medium">{p.jalur.nama}</span>
                     <span className="text-muted-foreground"> · {p.gelombang}</span>
                     <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
                        <CalendarRangeIcon className="size-3.5" aria-hidden />
                        {formatTanggal(p.tanggal_mulai)} – {formatTanggal(p.tanggal_berakhir)}
                     </span>
                  </span>
                  <StatusPeriodeBadge status={getStatusPeriode(p)} />
               </Link>
            </li>
         ))}
      </ul>
   );
}

export default function ProdiDetailPage() {
   const { id = "" } = useParams();
   const idValid = isUuid(id);
   const { data: prodi, isPending, isError, refetch } = useProdi(idValid ? id : "");

   useEffect(() => {
      if (!prodi) return;
      setPageSeo(
         `${prodi.nama} | Program Studi | PMB UIN Ar-Raniry`,
         `${prodi.nama} (${prodi.jenjang}) di ${prodi.fakultas.nama}. Informasi akreditasi, visi, misi, dan prospek karier.`,
      );
   }, [prodi]);

   const notFound = (
      <NotFound
         title="Program studi tidak ditemukan"
         description="Program studi yang kamu cari tidak tersedia."
         backTo="/program-studi"
         backLabel="Lihat semua program studi"
      />
   );

   if (!idValid) return notFound;
   if (isPending) {
      return (
         <PageContainer className="space-y-4 py-10">
            <Skeleton className="h-10 w-2/3" />
            <Skeleton className="h-40" />
         </PageContainer>
      );
   }
   if (isError) {
      return (
         <PageContainer className="py-10">
            <QueryError onRetry={() => refetch()} />
         </PageContainer>
      );
   }
   if (!prodi) return notFound;

   return (
      <>
         <PageHeader title={prodi.nama} description={prodi.fakultas.nama}>
            <Button asChild variant="link" className="mb-3 h-auto px-0">
               <Link to="/program-studi">
                  <ArrowLeftIcon data-icon="inline-start" aria-hidden />
                  Semua program studi
               </Link>
            </Button>
            <div className="mb-3 flex flex-wrap gap-2">
               <Badge variant="outline">{prodi.jenjang}</Badge>
               <AkreditasiBadge akreditasi={prodi.akreditasi} />
               {prodi.gelar_singkat && (
                  <Badge variant="secondary">
                     <GraduationCapIcon data-icon="inline-start" aria-hidden />
                     {prodi.gelar_singkat}
                  </Badge>
               )}
            </div>
         </PageHeader>

         <PageContainer className="grid gap-10 py-10 lg:grid-cols-[1fr_20rem]">
            <div className="space-y-8">
               {prodi.deskripsi && (
                  <Bagian title="Tentang program studi">
                     <div className="text-muted-foreground" dangerouslySetInnerHTML={{ __html: sanitizeRichText(prodi.deskripsi) }} />
                  </Bagian>
               )}
               {prodi.prospek_karier && (
                  <Bagian title="Prospek karier">
                     <div className="flex gap-2 text-muted-foreground">
                        <BriefcaseIcon className="mt-1 size-4 shrink-0" aria-hidden />
                        <div dangerouslySetInnerHTML={{ __html: sanitizeRichText(prodi.prospek_karier) }} />
                     </div>
                  </Bagian>
               )}
               {prodi.visi && (
                  <Bagian title="Visi">
                     <div className="text-muted-foreground" dangerouslySetInnerHTML={{ __html: sanitizeRichText(prodi.visi) }} />
                  </Bagian>
               )}
               {prodi.misi && (
                  <Bagian title="Misi">
                     <div className="whitespace-pre-line text-muted-foreground" dangerouslySetInnerHTML={{ __html: sanitizeRichText(prodi.misi) }} />
                  </Bagian>
               )}
               <Bagian title="Jalur pendaftaran">
                  <JalurProdi idProdi={prodi.id} />
               </Bagian>
            </div>

            <aside className="h-fit space-y-3 rounded-2xl border p-5 lg:sticky lg:top-24">
               <h2 className="font-semibold">Butuh informasi lebih lanjut?</h2>
               {prodi.kontak?.email && (
                  <a href={`mailto:${prodi.kontak.email}`} className="flex items-center gap-2 text-sm hover:underline">
                     <MailIcon className="size-4" aria-hidden />
                     {prodi.kontak.email}
                  </a>
               )}
               {prodi.kontak?.telepon && (
                  <p className="flex items-center gap-2 text-sm">
                     <PhoneIcon className="size-4" aria-hidden />
                     {prodi.kontak.telepon}
                  </p>
               )}
               <p className="text-sm text-muted-foreground">Hubungi tim PMB via WhatsApp ({site.jamLayanan}).</p>
               <Button asChild className="w-full">
                  <a href={site.whatsapp.url} target="_blank" rel="noopener noreferrer">
                     Konsultasi via WhatsApp
                  </a>
               </Button>
            </aside>
         </PageContainer>
      </>
   );
}

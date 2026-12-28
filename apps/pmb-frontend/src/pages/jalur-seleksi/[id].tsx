import { Link, useParams } from "react-router-dom";
import { ArrowLeftIcon, CheckCircle2Icon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import PageContainer from "@/components/layout/page-container";
import PageHeader from "@/components/page-header";
import NotFound from "@/components/not-found";
import QueryError from "@/components/query-error";
import StatusPeriodeBadge from "@/components/status-periode-badge";
import { usePeriode } from "@/lib/api/periode";
import { getStatusPeriode } from "@/lib/domain/periode";
import { formatJadwalSeleksi, formatTanggal, formatTarif } from "@/lib/domain/format";

function Bagian({ title, children }: { title: string; children: React.ReactNode }) {
   return (
      <section className="space-y-3">
         <h2 className="text-lg font-semibold">{title}</h2>
         {children}
      </section>
   );
}

export default function PeriodeDetailPage() {
   const { id = "" } = useParams();
   const { data: periode, isPending, isError, refetch } = usePeriode(id);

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
   if (!periode) {
      return (
         <NotFound
            title="Jalur pendaftaran tidak ditemukan"
            description="Jalur atau gelombang yang kamu cari tidak tersedia."
            backTo="/jalur-seleksi"
            backLabel="Lihat semua jalur"
         />
      );
   }

   const status = getStatusPeriode(periode);
   const jadwalSeleksi = periode.jadwal_seleksi ?? [];
   const jadwal = [
      {
         key: "pendaftaran",
         label: "Pendaftaran",
         nilai: `${formatTanggal(periode.tanggal_mulai)} – ${formatTanggal(periode.tanggal_berakhir)}`,
      },
      { key: "finalisasi", label: "Batas finalisasi", nilai: formatTanggal(periode.tanggal_akhir_finalisasi) },
      ...jadwalSeleksi.map((j) => ({
         key: j.id,
         label: `${j.nama} — ${j.jenis_program}`,
         nilai: [formatJadwalSeleksi(j), j.ruang].filter(Boolean).join(" · "),
      })),
      {
         key: "daftar-ulang",
         label: "Daftar ulang",
         nilai: `${formatTanggal(periode.tanggal_awal_daftar_ulang)} – ${formatTanggal(periode.tanggal_akhir_daftar_ulang)}`,
      },
   ];

   return (
      <>
         <PageHeader title={`${periode.jalur.nama} — ${periode.gelombang}`} description={periode.jalur.keterangan ?? undefined}>
            <Button asChild variant="link" className="mb-3 h-auto px-0">
               <Link to="/jalur-seleksi">
                  <ArrowLeftIcon data-icon="inline-start" aria-hidden />
                  Semua jalur
               </Link>
            </Button>
            <div className="mb-3 flex flex-wrap gap-2">
               <StatusPeriodeBadge status={status} />
               <Badge variant="outline">{periode.jenjang}</Badge>
               <Badge variant="outline">{periode.sistem_kuliah}</Badge>
               {periode.buka_kip_kuliah && <Badge variant="secondary">KIP Kuliah</Badge>}
               {periode.buka_beasiswa && <Badge variant="secondary">Beasiswa</Badge>}
            </div>
         </PageHeader>

         <PageContainer className="grid gap-10 py-10 lg:grid-cols-[1fr_20rem]">
            <div className="space-y-10">
               <Bagian title="Program studi dan biaya formulir">
                  {periode.program.length === 0 ? (
                     <p className="text-sm text-muted-foreground">Program studi untuk jalur ini belum diumumkan.</p>
                  ) : (
                     <div className="space-y-4">
                        {periode.program.map((g) => (
                           <div key={g.id} className="rounded-2xl border">
                              <div className="flex flex-wrap items-center justify-between gap-2 border-b bg-muted/40 px-5 py-3">
                                 <h3 className="font-medium">{g.jenis_program}</h3>
                                 <span className="text-sm">
                                    Biaya formulir: <span className="font-semibold">{formatTarif(g.tarif_formulir)}</span>
                                 </span>
                              </div>
                              {g.prodi.length === 0 ? (
                                 <p className="px-5 py-4 text-sm text-muted-foreground">Belum ada prodi</p>
                              ) : (
                                 <ul className="grid gap-x-6 gap-y-1 px-5 py-4 text-sm sm:grid-cols-2">
                                    {g.prodi.map((p) => (
                                       <li key={p.id}>
                                          <Link to={`/program-studi/${p.id}`} className="hover:text-primary hover:underline">
                                             {p.jenjang} {p.nama}
                                          </Link>
                                       </li>
                                    ))}
                                 </ul>
                              )}
                           </div>
                        ))}
                     </div>
                  )}
               </Bagian>

               <Bagian title="Syarat pendaftaran">
                  {periode.syarat.length === 0 ? (
                     <p className="text-sm text-muted-foreground">Syarat belum diumumkan.</p>
                  ) : (
                     <ul className="space-y-2">
                        {periode.syarat.map((s) => (
                           <li key={s} className="flex gap-2 text-sm">
                              <CheckCircle2Icon className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                              {s}
                           </li>
                        ))}
                     </ul>
                  )}
               </Bagian>
            </div>

            <aside className="h-fit space-y-5 rounded-2xl border p-5 lg:sticky lg:top-24">
               <h2 className="font-semibold">Jadwal</h2>
               <dl className="space-y-3 text-sm">
                  {jadwal.map((j) => (
                     <div key={j.key}>
                        <dt className="text-muted-foreground">{j.label}</dt>
                        <dd className="font-medium">{j.nilai}</dd>
                     </div>
                  ))}
               </dl>
               {status === "buka" ? (
                  <Button asChild className="w-full">
                     <Link to={`/daftar?periode=${encodeURIComponent(periode.id)}`}>Daftar Sekarang</Link>
                  </Button>
               ) : (
                  <Button className="w-full" disabled>
                     {status === "akan_dibuka" ? "Pendaftaran belum dibuka" : "Pendaftaran sudah ditutup"}
                  </Button>
               )}
            </aside>
         </PageContainer>
      </>
   );
}

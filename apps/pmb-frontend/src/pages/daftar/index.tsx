import { Link, useSearchParams } from "react-router-dom";
import { ArrowRightIcon, CheckCircle2Icon, CircleIcon, FileTextIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import PageContainer from "@/components/layout/page-container";
import PageHeader from "@/components/page-header";
import EmptyState from "@/components/empty-state";
import QueryError from "@/components/query-error";
import WajibMasuk from "@/components/pendaftaran/wajib-masuk";
import MulaiPendaftaran from "@/components/pendaftaran/mulai-pendaftaran";
import { usePeriodeList } from "@/lib/api/periode";
import { periodeDibukaUntukDaftar } from "@/lib/domain/periode";
import { formatTanggal } from "@/lib/domain/format";
import { usePendaftaranSaya } from "@/lib/portal/api";
import { batasFinalisasi, susunProgres } from "@/lib/portal/progres";

function DaftarSaya() {
   const saya = usePendaftaranSaya();
   const periode = usePeriodeList();

   if (saya.isPending || periode.isPending) return <Skeleton className="h-48 w-full rounded-2xl" />;
   if (saya.isError || periode.isError) return <QueryError onRetry={() => (saya.refetch(), periode.refetch())} />;

   const sudah = new Map(saya.data.map((p) => [p.periode_pendaftaran.id, p.id]));
   const dibuka = periodeDibukaUntukDaftar(periode.data);

   return (
      <div className="space-y-10">
         <section className="space-y-3">
            <h2 className="text-lg font-semibold">Pendaftaran saya</h2>
            {saya.data.length === 0 ? (
               <EmptyState icon={<FileTextIcon />} title="Belum ada pendaftaran" description="Pilih jalur yang sedang dibuka di bawah untuk mulai mendaftar." />
            ) : (
               <ul className="grid gap-3 sm:grid-cols-2">
                  {saya.data.map((p) => {
                     const langkah = susunProgres(p);
                     const selesai = langkah.filter((l) => l.selesai).length;
                     const persen = Math.round((selesai / langkah.length) * 100);
                     const berikutnya = langkah.find((l) => !l.selesai);
                     const tab = berikutnya?.value ?? "finalisasi";

                     return (
                        <li key={p.id} className="flex flex-col gap-4 rounded-2xl border p-5">
                           <div className="flex items-start justify-between gap-3">
                              <div>
                                 <p className="font-semibold">{p.periode_pendaftaran.jalur_pendaftaran.nama}</p>
                                 <p className="text-sm text-muted-foreground">
                                    {p.periode_pendaftaran.gelombang.nama} · {p.jenis_program_periode_pendaftaran.jenis_program.nama}
                                 </p>
                              </div>
                              {p.finalisasi_data === "IYA" ? (
                                 <Badge>
                                    <CheckCircle2Icon aria-hidden /> Final
                                 </Badge>
                              ) : p.status_bayar_formulir === "TIDAK" ? (
                                 <Badge variant="outline">Menunggu pembayaran</Badge>
                              ) : (
                                 <Badge variant="outline">Draf</Badge>
                              )}
                           </div>
                           <p className="text-sm">
                              Kode pendaftar: <span className="font-mono font-semibold">{p.kode_pendaftar}</span>
                           </p>
                           <section aria-label={`Progres pendaftaran ${p.kode_pendaftar}`} className="space-y-3">
                              <div className="flex items-center justify-between gap-3 text-sm">
                                 <p className="font-medium">Progres pengisian</p>
                                 <p className="text-muted-foreground">{selesai} dari {langkah.length} langkah</p>
                              </div>
                              <div
                                 role="progressbar"
                                 aria-label={`Progres pendaftaran ${p.kode_pendaftar}`}
                                 aria-valuemin={0}
                                 aria-valuemax={100}
                                 aria-valuenow={persen}
                                 className="h-2 overflow-hidden rounded-full bg-muted"
                              >
                                 <div className="h-full rounded-full bg-primary transition-[width]" style={{ width: `${persen}%` }} />
                              </div>
                              <ol className="grid gap-2 text-sm sm:grid-cols-2">
                                 {langkah.map((l) => (
                                    <li key={l.value} className="flex min-w-0 items-center gap-2">
                                       {l.selesai ? (
                                          <CheckCircle2Icon className="size-4 shrink-0 text-primary" aria-hidden />
                                       ) : (
                                          <CircleIcon className="size-4 shrink-0 text-muted-foreground" aria-hidden />
                                       )}
                                       <span className={l.selesai ? "text-muted-foreground" : "font-medium"}>{l.label}</span>
                                    </li>
                                 ))}
                              </ol>
                              <p className="text-sm text-muted-foreground">Batas pengisian: {formatTanggal(batasFinalisasi(p))}</p>
                           </section>
                           <Button asChild variant={p.finalisasi_data === "IYA" ? "outline" : "default"} className="w-fit">
                              <Link to={`/daftar/${p.id}#${tab}`}>
                                 {p.finalisasi_data === "IYA" ? "Lihat data" : berikutnya ? `Lanjutkan: ${berikutnya.label}` : "Lanjutkan pengisian"}
                                 <ArrowRightIcon data-icon="inline-end" aria-hidden />
                              </Link>
                           </Button>
                        </li>
                     );
                  })}
               </ul>
            )}
         </section>

         <section className="flex flex-col gap-3 rounded-2xl border border-primary/30 bg-primary/5 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
               <h2 className="font-semibold">Lulus seleksi nasional? Klaim data Anda</h2>
               <p className="text-sm text-muted-foreground">Peserta yang sudah lulus seleksi nasional tidak perlu mendaftar dari awal. Cocokkan data Anda lalu lengkapi biodata.</p>
            </div>
            <Button asChild className="w-fit shrink-0">
               <Link to="/daftar/klaim">
                  Klaim data
                  <ArrowRightIcon data-icon="inline-end" aria-hidden />
               </Link>
            </Button>
         </section>

         <section className="space-y-3">
            <h2 className="text-lg font-semibold">Jalur yang sedang dibuka</h2>
            {dibuka.length === 0 ? (
               <p className="text-sm text-muted-foreground">Belum ada jalur yang dibuka saat ini.</p>
            ) : (
               <ul className="grid gap-3 sm:grid-cols-2">
                  {dibuka.map((p) => {
                     const id = sudah.get(p.id);
                     return (
                        <li key={p.id} className="flex flex-col gap-2 rounded-2xl border p-5">
                           <p className="font-semibold">{p.jalur.nama}</p>
                           <p className="text-sm text-muted-foreground">
                              {p.gelombang} · {p.jenjang} · sampai {formatTanggal(p.tanggal_berakhir)}
                           </p>
                           <Button asChild variant={id ? "outline" : "default"} className="mt-1 w-fit">
                              <Link to={id ? `/daftar/${id}` : `/daftar?periode=${encodeURIComponent(p.id)}`}>{id ? "Sudah terdaftar, buka" : "Daftar"}</Link>
                           </Button>
                        </li>
                     );
                  })}
               </ul>
            )}
         </section>
      </div>
   );
}

export default function DaftarPage() {
   const [params] = useSearchParams();
   const idPeriode = params.get("periode");

   return (
      <WajibMasuk>
         <PageHeader
            title={idPeriode ? "Formulir pendaftaran" : "Pendaftaran mahasiswa baru"}
            description={idPeriode ? "Pilih jenis program dan lengkapi biodata. Data keluarga, pendidikan, dan pilihan program studi diisi di langkah berikutnya." : "Kelola pendaftaran Anda atau mulai pendaftaran baru."}
         />
         <PageContainer className="py-8">{idPeriode ? <MulaiPendaftaran idPeriode={idPeriode} /> : <DaftarSaya />}</PageContainer>
      </WajibMasuk>
   );
}

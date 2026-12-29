import { GagalMemuat } from "@/components/gagal-memuat";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useApiQuery } from "@/hooks/use-api-query";
import { cn } from "@/lib/utils";
import { keepPreviousData } from "@tanstack/react-query";
import { Skeleton } from "boneyard-js/react";
import { RefreshCw } from "lucide-react";
import type { ReactNode } from "react";
import { useSearchParams } from "react-router-dom";
import FilterDashboard from "./component/filter-dashboard";
import IsiAkreditasi from "./component/isi-akreditasi";
import IsiKehadiran from "./component/isi-kehadiran";
import IsiKeuangan from "./component/isi-keuangan";
import IsiLulusan from "./component/isi-lulusan";
import IsiMahasiswa from "./component/isi-mahasiswa";
import IsiPembelajaran from "./component/isi-pembelajaran";
import IsiPelaporan from "./component/isi-pelaporan";
import IsiPenerimaan from "./component/isi-penerimaan";
import { keuanganContoh } from "./component/keuangan-contoh";
import { PELAPORAN_CONTOH } from "./component/pelaporan-contoh";
import { endpoint, filterDariUrl, paramsDashboard, ringkasPeriode, type Dashboard, type OpsiFilter } from "./utils";

const jam = new Intl.DateTimeFormat("id-ID", { hour: "2-digit", minute: "2-digit" });

const KEUANGAN_CONTOH = keuanganContoh(new Date());

type KartuBaris = {
   kolom: string;
   /** Tanpa judul berarti isi kartu punya judulnya sendiri. */
   judul?: string;
   keterangan?: (data: Dashboard) => string;
   className?: string;
   isi: (data: Dashboard, pilihPeriode: (idPeriode: number) => void) => ReactNode;
};

/** Gaya kartu desain baru: sudut lebih kecil, garis tepi tipis, bayangan halus. */
const KARTU_BARU = "rounded-xl shadow-sm ring-foreground/10 [&_h2]:font-semibold";

const BARIS: KartuBaris[][] = [
   [
      { kolom: "col-12 col-lg-6", judul: "Mahasiswa", isi: (data) => <IsiMahasiswa data={data.mahasiswa} periode={data.periode.nama} /> },
      {
         kolom: "col-12 col-lg-3",
         judul: "Rerata Aktivitas Pembelajaran",
         isi: (data) => <IsiPembelajaran data={data.pembelajaran} periode={data.periode.nama} />,
      },
      {
         kolom: "col-12 col-lg-3",
         judul: "Rerata Kehadiran Mahasiswa",
         isi: (data) => <IsiKehadiran data={data.kehadiran} periode={data.periode.nama} />,
      },
   ],
   [
      { kolom: "col-12 col-lg-6", judul: "Pelaporan PDDikti", isi: () => <IsiPelaporan data={PELAPORAN_CONTOH} /> },
      { kolom: "col-12 col-lg-6", judul: "Akreditasi PT", isi: (data) => <IsiAkreditasi data={data.akreditasi} /> },
   ],
   [
      {
         kolom: "col-12 col-lg-6",
         judul: "Keuangan Akademik",
         keterangan: () => `Sampai dengan ${KEUANGAN_CONTOH.per_periode.at(-1)?.nama}`,
         className: KARTU_BARU,
         isi: () => <IsiKeuangan data={KEUANGAN_CONTOH} />,
      },
      {
         kolom: "col-12 col-lg-6",
         judul: "Penerimaan Mahasiswa Baru",
         keterangan: (data) => ringkasPeriode(data.periode.nama),
         className: KARTU_BARU,
         isi: (data, pilihPeriode) => <IsiPenerimaan data={data.penerimaan} periode={data.periode.nama} onPilihPeriode={pilihPeriode} />,
      },
   ],
   [{ kolom: "col-12", className: KARTU_BARU, isi: (data) => <IsiLulusan data={data.lulusan_tahunan} /> }],
];

export default function Page() {
   const [params, setParams] = useSearchParams();

   const queryOpsi = useApiQuery<{ data: OpsiFilter }>({ url: `${endpoint}/filter-options`, options: { enabled: true } });
   const opsi = queryOpsi.data?.data;

   const filter = opsi ? filterDariUrl(params, opsi) : { id_periode: null, unit: null };

   const query = useApiQuery<{ data: Dashboard }>({
      url: endpoint,
      params: paramsDashboard(filter),
      options: { enabled: filter.id_periode !== null, placeholderData: keepPreviousData },
   });
   const data = query.data?.data;

   const ubahFilter = (kunci: "periode" | "unit", nilai: string | null) =>
      setParams(
         (lama) => {
            const baru = new URLSearchParams(lama);
            if (nilai) baru.set(kunci, nilai);
            else baru.delete(kunci);
            return baru;
         },
         { replace: true },
      );

   const pilihPeriode = (idPeriode: number) => ubahFilter("periode", String(idPeriode));

   if (queryOpsi.isError) return <GagalMemuat title="Dashboard Pimpinan" onRetry={() => void queryOpsi.refetch()} />;

   return (
      <Skeleton loading={queryOpsi.isLoading || query.isLoading} name="beranda_dashboard" select="viewport" stagger={false}>
         {opsi && (
            <div className="flex flex-col gap-4">
               <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
                  <div className="flex items-center justify-between gap-3 xl:justify-start">
                     <h1 className="text-xl font-semibold">Dashboard Pimpinan</h1>
                     {data && (
                        <div className="text-muted-foreground flex items-center gap-1 text-xs">
                           <span>Diperbarui {jam.format(query.dataUpdatedAt)}</span>
                           <Button
                              variant="ghost"
                              size="icon-sm"
                              aria-label="Muat ulang data"
                              disabled={query.isFetching}
                              onClick={() => void query.refetch()}
                           >
                              <RefreshCw className={cn(query.isFetching && "motion-safe:animate-spin")} />
                           </Button>
                        </div>
                     )}
                  </div>
                  <FilterDashboard opsi={opsi} filter={filter} onChange={ubahFilter} />
               </div>

               {filter.id_periode === null && <p className="text-muted-foreground text-sm">Belum ada periode yang memiliki data.</p>}
               {query.isError && <GagalMemuat title="Data dashboard" onRetry={() => void query.refetch()} />}

               {data && !query.isError && (
                  <div
                     className={cn("flex flex-col gap-4 transition-opacity", query.isPlaceholderData && "opacity-50")}
                     aria-busy={query.isFetching}
                  >
                     {BARIS.map((card, i) => (
                        <section key={i} className="row md:gap-y-4" aria-label={`Baris ${i + 1}`}>
                           {card.map(({ kolom, judul, keterangan, className, isi }, j) => (
                              <div key={j} className={kolom}>
                                 <Card className={cn("h-full min-h-40", className)}>
                                    {judul && (
                                       <CardHeader>
                                          <CardTitle>
                                             <h2>{judul}</h2>
                                          </CardTitle>
                                          {keterangan && <CardDescription>{keterangan(data)}</CardDescription>}
                                       </CardHeader>
                                    )}
                                    <CardContent className="flex flex-1 flex-col">{isi(data, pilihPeriode)}</CardContent>
                                 </Card>
                              </div>
                           ))}
                        </section>
                     ))}
                  </div>
               )}
            </div>
         )}
      </Skeleton>
   );
}

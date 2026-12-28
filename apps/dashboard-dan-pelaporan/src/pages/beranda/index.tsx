import { GagalMemuat } from "@/components/gagal-memuat";
import { Button } from "@/components/ui/button";
import { useApiQuery } from "@/hooks/use-api-query";
import { cn } from "@/lib/utils";
import { keepPreviousData } from "@tanstack/react-query";
import { Skeleton } from "boneyard-js/react";
import { motion, useReducedMotion } from "framer-motion";
import { RefreshCw } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import DaftarPeringatan from "./component/daftar-peringatan";
import FilterDashboard from "./component/filter-dashboard";
import KartuAkreditasi from "./component/kartu-akreditasi";
import KartuDosen from "./component/kartu-dosen";
import KartuLulusan from "./component/kartu-lulusan";
import KartuMahasiswa from "./component/kartu-mahasiswa";
import KartuPenerimaan from "./component/kartu-penerimaan";
import { endpoint, filterDariUrl, paramsDashboard, susunPeringatan, type Dashboard, type OpsiFilter } from "./utils";

const jam = new Intl.DateTimeFormat("id-ID", { hour: "2-digit", minute: "2-digit" });

export default function Page() {
   const reduceMotion = useReducedMotion();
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

   if (queryOpsi.isError) return <GagalMemuat title="Dashboard Pimpinan" onRetry={() => void queryOpsi.refetch()} />;

   return (
      <Skeleton loading={queryOpsi.isLoading || query.isLoading} name="beranda_dashboard" select="viewport" stagger={false}>
         {opsi && (
            <motion.div
               initial={reduceMotion ? false : { opacity: 0, y: 8 }}
               animate={{ opacity: 1, y: 0 }}
               transition={{ duration: 0.2 }}
               className="flex flex-col gap-4"
            >
               <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                  <div className="flex items-center justify-between gap-3 lg:justify-start">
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
                     <DaftarPeringatan daftar={susunPeringatan(data)} />
                     <div className="grid gap-4 lg:grid-cols-3">
                        <KartuMahasiswa data={data.mahasiswa} periode={data.periode.nama} className="lg:col-span-2" />
                        <KartuAkreditasi data={data.akreditasi} />
                        <KartuPenerimaan
                           data={data.penerimaan}
                           periode={data.periode.nama}
                           onPilihPeriode={(idPeriode) => ubahFilter("periode", String(idPeriode))}
                           className="lg:col-span-2"
                        />
                        <KartuDosen data={data.dosen} />
                     </div>
                     <KartuLulusan data={data.lulusan} periode={data.periode.nama} />
                  </div>
               )}
            </motion.div>
         )}
      </Skeleton>
   );
}

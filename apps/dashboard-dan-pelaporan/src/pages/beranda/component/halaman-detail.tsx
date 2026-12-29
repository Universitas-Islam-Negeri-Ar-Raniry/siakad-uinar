import { GagalMemuat } from "@/components/gagal-memuat";
import { Button } from "@/components/ui/button";
import { useApiQuery } from "@/hooks/use-api-query";
import { cn } from "@/lib/utils";
import { keepPreviousData } from "@tanstack/react-query";
import { Skeleton } from "boneyard-js/react";
import { ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { useFilterDashboard } from "../use-filter-dashboard";
import { namaUnit, paramsDashboard } from "../utils";
import FilterDashboard from "./filter-dashboard";

type Props<T> = {
   judul: string;
   url: string;
   /** Nama skeleton di `src/bones`. */
   skeleton: string;
   /** `unit` adalah nama fakultas atau prodi yang dipilih; null berarti seluruh universitas. */
   children: (data: T, unit: string | null) => ReactNode;
};

const SNAPSHOT = { excludeSelectors: ["[data-tanpa-skeleton]"] };

/** Kerangka halaman detail: judul, filter periode dan unit, serta keadaan memuat dan gagal. */
export default function HalamanDetail<T>({ judul, url, skeleton, children }: Readonly<Props<T>>) {
   const { search } = useLocation();
   const { queryOpsi, opsi, filter, ubahFilter } = useFilterDashboard();
   const query = useApiQuery<{ data: T }>({
      url,
      params: paramsDashboard(filter),
      options: { enabled: filter.id_periode !== null, placeholderData: keepPreviousData },
   });
   const data = query.data?.data;

   if (queryOpsi.isError) return <GagalMemuat title={judul} onRetry={() => void queryOpsi.refetch()} />;

   return (
      <Skeleton
         loading={queryOpsi.isLoading || query.isLoading}
         name={skeleton}
         select="viewport"
         stagger={false}
         snapshotConfig={SNAPSHOT}
      >
         {opsi && (
            <div className="flex flex-col gap-4">
               <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
                  <div className="flex items-center gap-2">
                     <Button asChild variant="ghost" size="icon-sm">
                        <Link to={{ pathname: "/beranda", search }} aria-label="Kembali ke Dashboard Pimpinan">
                           <ArrowLeft />
                        </Link>
                     </Button>
                     <h1 className="text-xl font-semibold">{judul}</h1>
                  </div>
                  <FilterDashboard opsi={opsi} filter={filter} onChange={ubahFilter} />
               </div>

               {filter.id_periode === null && <p className="text-muted-foreground text-sm">Belum ada periode yang memiliki data.</p>}
               {query.isError && <GagalMemuat title={`Data ${judul}`} onRetry={() => void query.refetch()} />}

               {data && !query.isError && (
                  <div
                     className={cn("flex min-w-0 flex-col gap-4 transition-opacity", query.isPlaceholderData && "opacity-50")}
                     aria-busy={query.isFetching}
                  >
                     {children(data, namaUnit(opsi, filter.unit))}
                  </div>
               )}
            </div>
         )}
      </Skeleton>
   );
}

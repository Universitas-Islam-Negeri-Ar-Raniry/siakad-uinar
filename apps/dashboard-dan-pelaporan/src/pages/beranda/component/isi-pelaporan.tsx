import { GagalMemuat } from "@/components/gagal-memuat";
import { useApiQuery } from "@/hooks/use-api-query";
import { Skeleton } from "boneyard-js/react";
import Donat from "../pelaporan/component/donat";
import { FEEDER_GAGAL, URL_PELAPORAN, persenPelaporan, siakadBelumLengkap, type DetailPelaporan } from "../pelaporan/utils";
import { useFilterDashboard } from "../use-filter-dashboard";
import { formatAngka, paramsDashboard } from "../utils";
import TautanDetail from "./tautan-detail";

type Ringkasan = DetailPelaporan["ringkasan"];

function teksSelisih(siakad: number, feeder: number) {
   if (feeder === siakad) return "Tidak ada";
   return `${formatAngka(Math.abs(feeder - siakad))} lebih ${feeder > siakad ? "banyak" : "sedikit"} di Feeder`;
}

function pesan({ siakad, feeder }: Ringkasan) {
   if (feeder === null) return FEEDER_GAGAL;
   if (siakadBelumLengkap({ siakad, feeder })) return "AKM Siakad belum lengkap, jadi persentase pelaporannya belum bisa dihitung.";
   return null;
}

function Isi({ ringkasan }: Readonly<{ ringkasan: Ringkasan }>) {
   const { siakad, feeder } = ringkasan;

   if (siakad === 0 && feeder === 0) {
      return <p className="text-muted-foreground text-sm">Belum ada AKM pada periode ini. Silakan periksa data di Profeeder.</p>;
   }

   const persen = persenPelaporan(ringkasan);
   const keterangan = pesan(ringkasan);

   return (
      <div className="flex flex-col items-center gap-6 sm:flex-row lg:flex-col xl:flex-row">
         {keterangan || persen === null ? (
            <p className="text-muted-foreground w-full min-w-0 flex-1 text-sm">{keterangan}</p>
         ) : (
            <Donat
               persen={persen}
               label="Pelaporan"
               rincian={`AKM Feeder ${formatAngka(feeder ?? 0)} dari AKM Siakad ${formatAngka(siakad)}`}
               warna="stroke-kategori-1"
               className="mx-0 size-44 shrink-0 text-sm"
            />
         )}
         <dl className="flex w-full min-w-0 flex-1 flex-col gap-2 text-sm">
            <div className="flex items-center justify-between gap-2">
               <dt>AKM Siakad</dt>
               <dd className="font-medium tabular-nums">{formatAngka(siakad)}</dd>
            </div>
            <div className="flex items-center justify-between gap-2">
               <dt className="flex items-center gap-2">
                  <span className="bg-kategori-1 size-2.5 shrink-0 rounded-sm" aria-hidden="true" />
                  AKM Feeder
               </dt>
               <dd className="font-medium tabular-nums">{feeder === null ? "—" : formatAngka(feeder)}</dd>
            </div>
            {feeder !== null && (
               <div className="flex flex-wrap items-center justify-between gap-x-2 border-t pt-2">
                  <dt>Selisih</dt>
                  <dd className="font-medium tabular-nums">{teksSelisih(siakad, feeder)}</dd>
               </div>
            )}
         </dl>
      </div>
   );
}

/** Mengambil datanya sendiri: Feeder bisa lambat atau mati, dan card lain tidak boleh ikut menunggu. */
export default function IsiPelaporan() {
   const { filter } = useFilterDashboard();
   const query = useApiQuery<{ data: DetailPelaporan }>({
      url: URL_PELAPORAN,
      params: paramsDashboard(filter),
      options: { enabled: filter.id_periode !== null },
   });
   const ringkasan = query.data?.data.ringkasan;

   return (
      <div className="flex flex-1 flex-col gap-4">
         {query.isError ? (
            <GagalMemuat title="Pelaporan PDDikti" onRetry={() => void query.refetch()} />
         ) : (
            <Skeleton loading={query.isLoading} name="beranda_kartu_pelaporan" select="viewport" stagger={false} className="my-auto">
               {ringkasan && <Isi ringkasan={ringkasan} />}
            </Skeleton>
         )}
         <div className="flex justify-end border-t pt-3">
            <TautanDetail ke="/beranda/pelaporan" judul="Pelaporan PDDikti" />
         </div>
      </div>
   );
}

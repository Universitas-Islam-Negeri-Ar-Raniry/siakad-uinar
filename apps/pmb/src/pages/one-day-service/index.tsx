import EksporXlsxButton from "@/components/ekspor-xlsx-button";
import Combobox from "@/components/forms/combobox";
import { PageTransition } from "@/components/page-transition";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { formatNumber } from "@/lib/utils";
import { BoneSuspense, Skeleton } from "boneyard-js/react";
import { ClipboardList, GraduationCap, Plus, UserCheck, UserSearch, type LucideIcon } from "lucide-react";
import { lazy, Suspense, useState, type ComponentType, type LazyExoticComponent, type ReactNode } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Filter from "./component/filter";
import type { Kartu, RingkasanOds } from "./component/kartu";
import Statistik from "./component/statistik";
import TabPeminat from "./component/tab-peminat";
import {
   defaultParamsPeminat,
   endpoint,
   judulHalaman,
   LABEL_TAB,
   TAB_ODS,
   tabDariUrl,
   URL_PEMINAT,
   URL_RINGKASAN,
   type OpsiOds,
   type ParamsPeminat,
   type PropsTabOds,
   type TabOds,
} from "./utils";

const FilterPeminat = lazy(() => import("./component/filter-peminat"));

const IKON_TAB: Record<TabOds, LucideIcon> = {
   peminat: UserSearch,
   pendaftar: UserCheck,
   "peserta-seleksi": ClipboardList,
   "daftar-ulang": GraduationCap,
};

/** Tahapan setelah calon peminat; dimuat per file `component/tab-<kode>.tsx`. */
const KONTEN_TAB: Record<Exclude<TabOds, "peminat">, LazyExoticComponent<ComponentType<PropsTabOds>>> = {
   pendaftar: lazy(() => import("./component/tab-pendaftar")),
   "peserta-seleksi": lazy(() => import("./component/tab-peserta-seleksi")),
   "daftar-ulang": lazy(() => import("./component/tab-daftar-ulang")),
};
const TAB_LANJUTAN = ["pendaftar", "peserta-seleksi", "daftar-ulang"] as const;

/** Cadangan saat potongan kode tab diunduh; bentuk kasar kartu tabel karena konten tab belum tersedia. */
const FIXTURE_MUAT = (
   <div className="flex flex-col gap-4 rounded-xl border p-6">
      <div className="h-6 w-48 rounded-md border" />
      <div className="h-4 w-80 max-w-full rounded-md border" />
      <div className="h-9 rounded-md border" />
      {Array.from({ length: 5 }, (_, i) => (
         <div key={i} className="h-14 rounded-md border" />
      ))}
   </div>
);

function MuatTab() {
   return (
      <Skeleton loading name="one_day_service_muat_tab" select="viewport" fixture={FIXTURE_MUAT}>
         {FIXTURE_MUAT}
      </Skeleton>
   );
}

export default function Index() {
   const { search: query, hash } = useLocation();
   const navigate = useNavigate();
   const tab = tabDariUrl(hash);
   const [idPeriode, setIdPeriode] = useState("");
   const [cariPeminat, setCariPeminat] = useState("");
   const [paramsPeminat, setParamsPeminat] = useState<ParamsPeminat>(defaultParamsPeminat);
   const [cariLanjutan, setCariLanjutan] = useState("");
   const [searchLanjutan, setSearchLanjutan] = useState("");

   const { content: opsi } = useGetQueryDetail<Partial<OpsiOds>>({ endpoint, id: "opsi" });
   const ringkasan = useGetQueryDetail<Partial<RingkasanOds>>({ endpoint: URL_RINGKASAN, params: { id_periode_pendaftaran: idPeriode } });
   const periode = opsi.periode ?? [];
   const total = (ringkasan.content.belum_dihubungi ?? 0) + (ringkasan.content.sudah_dihubungi ?? 0);

   const ubahTab = (value: string) => navigate({ search: query, hash: value }, { replace: true });

   const pilihKartu = (kartu: Kartu, aktif: boolean) => {
      ubahTab(kartu.tab);
      if (!kartu.filter) return;
      const kosong = Object.fromEntries(Object.keys(kartu.filter).map((k) => [k, ""]));
      setParamsPeminat((prev) => ({ ...prev, ...(aktif ? kosong : kartu.filter) }));
   };

   const params = { ...paramsPeminat, id_periode_pendaftaran: idPeriode };
   const filterLanjutan = (tambahan?: ReactNode) => (
      <Filter search={cariLanjutan} setSearch={setCariLanjutan} onSearch={() => setSearchLanjutan(cariLanjutan.trim())}>
         {tambahan}
      </Filter>
   );

   return (
      <PageTransition>
         <div className="flex flex-col gap-6">
            <header className="flex flex-wrap items-start justify-between gap-3">
               <div>
                  <h1 className="text-xl font-semibold">{judulHalaman(periode, idPeriode)}</h1>
                  <p className="text-sm text-muted-foreground tabular-nums">
                     {ringkasan.isLoading
                        ? "Memuat jumlah data…"
                        : ringkasan.error
                          ? "Jumlah data tidak tersedia"
                          : `${formatNumber(total)} data calon peminat`}
                  </p>
               </div>
               <div className="flex w-full flex-wrap items-center gap-2 lg:w-auto">
                  <div className="-mx-2 w-[calc(100%+1rem)] sm:w-72">
                     <Combobox placeholder="Semua periode ODS" options={periode} value={idPeriode} onChange={setIdPeriode} />
                  </div>
                  <EksporXlsxButton endpoint={URL_PEMINAT} params={params} namaBerkas="calon-peminat.xlsx" label="Export Excel" />
                  <Button asChild>
                     <Link to="/pendaftar/forms">
                        <Plus aria-hidden /> Tambah Calon Peminat
                     </Link>
                  </Button>
               </div>
            </header>

            <Statistik
               ringkasan={ringkasan.content}
               memuat={ringkasan.isLoading}
               gagal={Boolean(ringkasan.error)}
               onMuatUlang={() => void ringkasan.refetch()}
               params={paramsPeminat}
               onPilih={pilihKartu}
            />

            <Tabs value={tab} onValueChange={ubahTab} className="gap-4">
               <div className="max-w-full overflow-x-auto pb-1">
                  <TabsList className="w-max" aria-label="Tahapan one day service">
                     {TAB_ODS.map((kode) => {
                        const Ikon = IKON_TAB[kode];
                        return (
                           <TabsTrigger key={kode} value={kode}>
                              <Ikon aria-hidden />
                              {LABEL_TAB[kode]}
                           </TabsTrigger>
                        );
                     })}
                  </TabsList>
               </div>
               <TabsContent value="peminat" className="min-w-0">
                  <TabPeminat
                     params={params}
                     terfilter={Object.values(params).some(Boolean)}
                     filter={
                        <BoneSuspense name="one_day_service_filter_peminat">
                           <FilterPeminat
                              search={cariPeminat}
                              setSearch={setCariPeminat}
                              params={paramsPeminat}
                              setParams={setParamsPeminat}
                              opsiProdi={opsi.prodi ?? []}
                           />
                        </BoneSuspense>
                     }
                  />
               </TabsContent>
               {TAB_LANJUTAN.map((kode) => {
                  const Konten = KONTEN_TAB[kode];
                  return (
                     <TabsContent key={kode} value={kode} className="min-w-0">
                        <Suspense fallback={<MuatTab />}>
                           <Konten params={{ search: searchLanjutan, id_periode_pendaftaran: idPeriode }} filter={filterLanjutan} />
                        </Suspense>
                     </TabsContent>
                  );
               })}
            </Tabs>
         </div>
      </PageTransition>
   );
}

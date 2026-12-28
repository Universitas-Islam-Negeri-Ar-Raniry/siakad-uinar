import { PageTransition } from "@/components/page-transition";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Hourglass } from "lucide-react";
import { Skeleton } from "boneyard-js/react";
import { lazy, Suspense, type ComponentType, type LazyExoticComponent } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { FilterLingkupBar } from "./component/filter-lingkup";
import { useUbahParam } from "./use-ubah-param";
import { filterDariUrl, TAB_LIST, tabDariUrl, type FilterLingkup, type NamaTab } from "./utils";

type PropsTab = { filter: FilterLingkup };

/** Konten tab dimuat per file `component/tab/<kode>.tsx`; tab yang belum ada menampilkan placeholder. */
const KONTEN_TAB: Partial<Record<NamaTab, LazyExoticComponent<ComponentType<PropsTab>>>> = {
   statistik: lazy(() => import("./component/tab/statistik")),
   "info-grafik": lazy(() => import("./component/tab/info-grafik")),
   "funnel-bulanan": lazy(() => import("./component/tab/funnel-bulanan")),
   mahasiswa: lazy(() => import("./component/tab/mahasiswa")),
   wilayah: lazy(() => import("./component/tab/wilayah")),
   sekolah: lazy(() => import("./component/tab/sekolah")),
   "perguruan-tinggi": lazy(() => import("./component/tab/perguruan-tinggi")),
   seleksi: lazy(() => import("./component/tab/seleksi")),
   kuesioner: lazy(() => import("./component/tab/kuesioner")),
   "orang-tua": lazy(() => import("./component/tab/orang-tua")),
};

/** Cadangan saat potongan kode tab sedang diunduh; bentuknya kasar karena konten tab belum tersedia. */
const FIXTURE_MUAT = (
   <div className="flex flex-col gap-4">
      <div className="h-32 rounded-xl border" />
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
         {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="h-24 rounded-xl border" />
         ))}
      </div>
      <div className="h-56 rounded-xl border" />
   </div>
);

function MuatTab() {
   return (
      <Skeleton loading name="beranda_muat_tab" select="viewport" fixture={FIXTURE_MUAT}>
         {FIXTURE_MUAT}
      </Skeleton>
   );
}

function Segera() {
   return (
      <Empty className="border">
         <EmptyHeader>
            <EmptyMedia variant="icon">
               <Hourglass />
            </EmptyMedia>
            <EmptyTitle>Segera hadir</EmptyTitle>
            <EmptyDescription>Tab ini sedang disiapkan.</EmptyDescription>
         </EmptyHeader>
      </Empty>
   );
}

export default function Index() {
   const { search, hash } = useLocation();

   const navigate = useNavigate();
   const ubahParam = useUbahParam();

   const tab = tabDariUrl(hash);
   const filter = filterDariUrl(search);

   const ubahTab = (value: string) => navigate({ search, hash: value }, { replace: true });

   return (
      <PageTransition>
         <div className="flex flex-col gap-4">
            <h1 className="text-xl font-semibold">Beranda</h1>
            <FilterLingkupBar filter={filter} onChange={ubahParam} />
            <Tabs value={tab} onValueChange={ubahTab} className="gap-4">
               <div className="max-w-full overflow-x-auto pb-1">
                  <TabsList className="w-max">
                     {TAB_LIST.map((item) => (
                        <TabsTrigger key={item.kode} value={item.kode}>
                           {item.label}
                        </TabsTrigger>
                     ))}
                  </TabsList>
               </div>
               {TAB_LIST.map((item) => {
                  const Konten = KONTEN_TAB[item.kode];
                  return (
                     <TabsContent key={item.kode} value={item.kode}>
                        {Konten ? (
                           <Suspense fallback={<MuatTab />}>
                              <Konten filter={filter} />
                           </Suspense>
                        ) : (
                           <Segera />
                        )}
                     </TabsContent>
                  );
               })}
            </Tabs>
         </div>
      </PageTransition>
   );
}

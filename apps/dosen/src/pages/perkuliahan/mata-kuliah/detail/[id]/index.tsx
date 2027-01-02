import { HalamanDetail } from "@/components/halaman-detail";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BookOpen, CalendarCheck, ClipboardCheck, FileText, ListChecks, Network, Shapes, type LucideIcon } from "lucide-react";
import type { ComponentType } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { DataCpmk } from "./component/data-cpmk";
import { DataMataKuliah } from "./component/data-mata-kuliah";
import { DetailRps } from "./component/detail-rps";
import { MappingSubstansi } from "./component/mapping-substansi";
import { PemetaanCpl } from "./component/pemetaan-cpl";
import { RencanaEvaluasi } from "./component/rencana-evaluasi";
import { RencanaPembelajaran } from "./component/rencana-pembelajaran";
import type { MataKuliah, TabProps } from "./types";

type Tab = {
   value: string;
   label: string;
   icon: LucideIcon;
   Isi: ComponentType<TabProps>;
   /** Isinya berbeda tiap periode, jadi periodenya ditampilkan. */
   perPeriode?: boolean;
};

const TABS: Tab[] = [
   { value: "data-mata-kuliah", label: "Data Mata Kuliah", icon: BookOpen, Isi: DataMataKuliah },
   { value: "mapping-substansi", label: "Mapping Substansi", icon: Shapes, Isi: MappingSubstansi },
   { value: "pemetaan-cpl", label: "Pemetaan CPL", icon: Network, Isi: PemetaanCpl },
   { value: "data-cpmk", label: "Data CPMK", icon: ListChecks, Isi: DataCpmk },
   { value: "detail-rps", label: "Detail RPS", icon: FileText, Isi: DetailRps, perPeriode: true },
   { value: "rencana-pembelajaran", label: "Rencana Pembelajaran", icon: CalendarCheck, Isi: RencanaPembelajaran, perPeriode: true },
   { value: "rencana-evaluasi", label: "Rencana Evaluasi", icon: ClipboardCheck, Isi: RencanaEvaluasi, perPeriode: true },
];

function TabMataKuliah({ matakuliah }: TabProps) {
   // Disimpan sebagai hash agar tetap terbuka setelah dimuat ulang, tetapi tidak ikut terbawa ke daftar.
   const { hash, search } = useLocation();
   const navigate = useNavigate();
   const aktif = TABS.find((tab) => `#${tab.value}` === hash) ?? TABS[0];

   return (
      <Tabs orientation="vertical" value={aktif.value} onValueChange={(value) => navigate({ search, hash: value }, { replace: true })}>
         <TabsList aria-label="Bagian detail mata kuliah">
            {TABS.map(({ value, label, icon: Icon }) => (
               <TabsTrigger key={value} value={value}>
                  <Icon aria-hidden="true" /> {label}
               </TabsTrigger>
            ))}
         </TabsList>
         {TABS.map(({ value, label, Isi, perPeriode }) => (
            <TabsContent key={value} value={value} className="space-y-3 lg:pl-3">
               <div>
                  <h3 className="text-base font-medium">{label}</h3>
                  {perPeriode && <p className="text-muted-foreground">Periode {matakuliah.periode}</p>}
               </div>
               <Isi matakuliah={matakuliah} />
            </TabsContent>
         ))}
      </Tabs>
   );
}

export default function Index() {
   const [searchParams] = useSearchParams();

   return (
      <HalamanDetail<MataKuliah>
         endpoint="/perkuliahan/mata-kuliah"
         name="perkuliahan_mata_kuliah_detail"
         title="Mata Kuliah"
         params={{ id_periode: Number(searchParams.get("periode")) || undefined }}
      >
         {(matakuliah) => <TabMataKuliah matakuliah={matakuliah} />}
      </HalamanDetail>
   );
}

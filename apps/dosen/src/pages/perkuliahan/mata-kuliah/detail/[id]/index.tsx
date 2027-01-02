import { HalamanDetail } from "@/components/halaman-detail";
import { TabDetail } from "@/components/tab-detail";
import { BookOpen, CalendarCheck, ClipboardCheck, FileText, ListChecks, Network, Shapes, type LucideIcon } from "lucide-react";
import type { ComponentType } from "react";
import { useSearchParams } from "react-router-dom";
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

export default function Index() {
   const [searchParams] = useSearchParams();

   return (
      <HalamanDetail<MataKuliah>
         endpoint="/perkuliahan/mata-kuliah"
         name="perkuliahan_mata_kuliah_detail"
         title="Mata Kuliah"
         params={{ id_periode: Number(searchParams.get("periode")) || undefined }}
      >
         {(matakuliah) => (
            <TabDetail
               label="Bagian detail mata kuliah"
               tabs={TABS.map(({ Isi, perPeriode, ...tab }) => ({
                  ...tab,
                  description: perPeriode ? `Periode ${matakuliah.periode}` : undefined,
                  isi: <Isi matakuliah={matakuliah} />,
               }))}
            />
         )}
      </HalamanDetail>
   );
}

import type { KategoriCplFormValues } from "@/lib/types/kategori_cpl";
import { transformManajemenCpl, type ManajemenCplFormValues } from "@/lib/types/manajemen_cpl";
import { matakuliahRpsFormDefaults, transformMatakuliahRps, type MatakuliahRpsFormValues } from "@/lib/types/matakuliah_rps";
import { transformMetodeEvaluasi, type MetodeEvaluasiFormValues } from "@/lib/types/metode_evaluasi";
import { transformPemetaanCplMk, type PemetaanCplMkFormValues } from "@/lib/types/pemetaan_cpl_mk";
import { transformPemetaanCpmk, type PemetaanCpmkFormValues } from "@/lib/types/pemetaan_cpmk";
import { transformPemetaanCpmkCpl, type PemetaanCpmkCplFormValues } from "@/lib/types/pemetaan_cpmk_cpl";
import { transformRencanaEvaluasi, type RencanaEvaluasiFormValues } from "@/lib/types/rencana_evaluasi";
import { transformRencanaEvaluasiCpmk, type RencanaEvaluasiCpmkFormValues } from "@/lib/types/rencana_evaluasi_cpmk";
import {
   rencanaPembelajaranFormDefaults,
   transformRencanaPembelajaran,
   type RencanaPembelajaranFormValues,
} from "@/lib/types/rencana_pembelajaran";
import type { SyaratLulusEvaluasiFormValues } from "@/lib/types/syarat_lulus_evaluasi";
import { transformUnsurNilai, type UnsurNilaiFormValues } from "@/lib/types/unsur_nilai";
import { BookOpen, CalendarCheck, ClipboardCheck, FileText, ListChecks, Network } from "lucide-react";

export const endpoint = "/perkuliahan/kurikulum/matakuliah";

export type TabActive = "data-matakuliah" | "pemetaan-cpl" | "pemetaan-cpmk" | "detail-rps" | "rencana-pembelajaran" | "rencana-evaluasi";

export const detailTabsMenus = [
   {
      value: "data-matakuliah",
      label: "Data Mata Kuliah",
      icon: BookOpen,
   },
   {
      value: "pemetaan-cpl",
      label: "Pemetaan CPL",
      icon: Network,
   },
   { value: "pemetaan-cpmk", label: "Pemetaan CPMK", icon: ListChecks },
   { value: "detail-rps", label: "Detail RPS", icon: FileText },
   { value: "rencana-pembelajaran", label: "Rencana Pembelajaran", icon: CalendarCheck },
   { value: "rencana-evaluasi", label: "Rencana Evaluasi", icon: ClipboardCheck },
];

export type CartActionInit = {
   tabActive: TabActive;
   addForms: boolean;
   setAddForms: (val: boolean) => void;
   editForms: boolean;
   setEditForms: (val: boolean) => void;
   isPending: boolean;
   handleSubmit: () => void;
};

export type PemetaanCplRow = PemetaanCplMkFormValues & { manajemen_cpl: ManajemenCplFormValues & { kategori_cpl: KategoriCplFormValues } };
export type PemetaanCPMKRow = PemetaanCpmkFormValues & { pemetaan_cpmk_cpl: PemetaanCpmkCplFormValues[] };
export type RencanaEvaluasiRow = RencanaEvaluasiFormValues & {
   unsur_nilai: UnsurNilaiFormValues & { metode_evaluasi: MetodeEvaluasiFormValues };
   rencana_evaluasi_cpmk: RencanaEvaluasiCpmkFormValues[];
   syarat_lulus_evaluasi: SyaratLulusEvaluasiFormValues;
};

export interface AppFormValues extends MatakuliahRpsFormValues, RencanaPembelajaranFormValues {
   pemetaan_cpl_mk: PemetaanCplRow[];
   pemetaan_cpmk: PemetaanCPMKRow[];
   mapping_cpmk_pembelajaran: { value: string; label: string }[];
   rencana_evaluasi: RencanaEvaluasiRow[];
}

export const appFormValues = (): AppFormValues => ({
   pemetaan_cpl_mk: [],
   pemetaan_cpmk: [],
   ...matakuliahRpsFormDefaults,
   ...rencanaPembelajaranFormDefaults,
   mapping_cpmk_pembelajaran: [],
   rencana_evaluasi: [],
});

export const transformHandleSubmit = (tabActive: TabActive, value: AppFormValues) => {
   switch (tabActive) {
      case "pemetaan-cpl":
         return {
            pemetaan_cpl_mk:
               value?.pemetaan_cpl_mk?.map((item) => {
                  const { manajemen_cpl, ...res } = item;
                  const { kategori_cpl, ...manajemenCplRes } = manajemen_cpl;

                  return {
                     ...transformPemetaanCplMk(res),
                     manajemen_cpl: { ...transformManajemenCpl(manajemenCplRes), kategori_cpl },
                  };
               }) ?? [],
         };
      case "pemetaan-cpmk":
         return {
            pemetaan_cpmk:
               value?.pemetaan_cpmk?.map((item) => {
                  const { pemetaan_cpmk_cpl, ...resPemetaanCPMK } = item;

                  return {
                     ...transformPemetaanCpmk(resPemetaanCPMK),
                     pemetaan_cpmk_cpl: pemetaan_cpmk_cpl.map((pcc) => transformPemetaanCpmkCpl({ ...pcc })) ?? [],
                  };
               }) ?? [],
         };
      case "detail-rps": {
         const { ...rpsValues } = value;
         return transformMatakuliahRps(rpsValues);
      }
      case "rencana-pembelajaran": {
         const { mapping_cpmk_pembelajaran, ...rencanaPembelajaranValues } = value;

         return {
            ...transformRencanaPembelajaran(rencanaPembelajaranValues),
            mapping_cpmk_pembelajaran,
         };
      }
      case "rencana-evaluasi":
         return {
            rencana_evaluasi:
               value?.rencana_evaluasi?.map((item) => {
                  const { unsur_nilai, rencana_evaluasi_cpmk, syarat_lulus_evaluasi, ...rencanaEvaluasiValue } = item;
                  const { metode_evaluasi, ...unsurNilaiValue } = unsur_nilai;

                  return {
                     ...transformRencanaEvaluasi(rencanaEvaluasiValue),
                     unsur_nilai: {
                        ...transformUnsurNilai(unsurNilaiValue),
                        metode_evaluasi: transformMetodeEvaluasi({ ...metode_evaluasi }),
                     },
                     rencana_evaluasi_cpmk: rencana_evaluasi_cpmk?.map((rec) => transformRencanaEvaluasiCpmk({ ...rec })) ?? [],
                     syarat_lulus_evaluasi,
                  };
               }) ?? [],
         };
      default:
         return {};
   }
};

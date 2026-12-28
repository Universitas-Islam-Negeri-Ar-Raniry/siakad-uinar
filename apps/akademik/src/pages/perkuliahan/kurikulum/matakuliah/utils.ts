import { matakuliahFormDefaults } from "@/lib/types/matakuliah";
import { type MatakuliahRpsFormValues } from "@/lib/types/matakuliah_rps";
import { type RencanaPembelajaranFormValues } from "@/lib/types/rencana_pembelajaran";
import type { PemetaanCplMkFormValues } from "@/lib/types/pemetaan_cpl_mk";
import type { ManajemenCplFormValues } from "@/lib/types/manajemen_cpl";
import type { PemetaanCpmkFormValues } from "@/lib/types/pemetaan_cpmk";
import type { PemetaanCpmkCplFormValues } from "@/lib/types/pemetaan_cpmk_cpl";
import type { RencanaEvaluasiFormValues } from "@/lib/types/rencana_evaluasi";

export const endpoint = "/perkuliahan/kurikulum/matakuliah";

export const initDefaultValue = {
   ...matakuliahFormDefaults,
   koordinator_matakuliah: {
      value: "" as string,
      label: "" as string,
   },
   pengembang_rps: [] as { value: string; label: string }[],
};

export type FormValuesMap = {
   "pemetaan-cpl"?: Array<PemetaanCplMkFormValues & { manajemen_cpl: ManajemenCplFormValues }>;
   pemetaan_cpmk?: Array<PemetaanCpmkFormValues & { pemetaan_cpmk_cpl: PemetaanCpmkCplFormValues[] }>;
   mapping_cpmk_pembelajaran?: { value: string; label: string }[];
   rencana_evaluasi?: Array<RencanaEvaluasiFormValues>;
} & MatakuliahRpsFormValues &
   RencanaPembelajaranFormValues;

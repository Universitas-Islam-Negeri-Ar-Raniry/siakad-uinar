import type { BonesJSON } from "@/components/auto-bones";
import type { IyaTidak } from "@/lib/types/iya_tidak";
import type { ManajemenCapaian } from "@/lib/types/manajemen_capaian";
import { manajemenCplFormDefaults, type ManajemenCplFormValues } from "@/lib/types/manajemen_cpl";
import { manajemenPlFormDefaults, type ManajemenPlFormValues } from "@/lib/types/manajemen_pl";
import type { ProgramStudi } from "@/lib/types/program_studi";
import type { TahunKurikulum } from "@/lib/types/tahun_kurikulum";
import { GitBranch, Link, Settings, Target, type LucideIcon } from "lucide-react";
import { type ComponentType, type Dispatch, type SetStateAction } from "react";

export const endpoint = "/perkuliahan/kurikulum/manajemen-capaian";

export type TabMenus = {
   value: string;
   label: string;
   icon: LucideIcon;
   component?: ComponentType<{
      content: ManajemenCapaian;
      setIsEditData?: (val: string) => void;
   }>;
   componentForms?: ComponentType<{
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      form: any;
      isEditData: string;
   }>;
   formSkeleton?: BonesJSON;
   endpoint?: string;
};

export const detailTabMenus: TabMenus[] = [
   {
      value: "manajemen-pl",
      label: "Manajemen PL",
      icon: Settings,
      endpoint: `${endpoint}/manajemen-pl`,
   },
   {
      value: "manajemen-cpl",
      label: "Manajemen CPL",
      icon: Target,
      endpoint: `${endpoint}/manajemen-cpl`,
   },
   {
      value: "pemetaan-pl-cpl",
      label: "Pemetaan PL -> CPL",
      icon: GitBranch,
      endpoint: `${endpoint}/pemetaan-pl-cpl`,
   },
   { value: "pemetaan-cpl-mk", label: "Pemetaan CPL -> MK", icon: Link, endpoint: `${endpoint}/pemetaan-cpl-mk` },
];

type PemetaanPlCpl = Record<string, Record<string, boolean>>;

export type FormsValues = Partial<ManajemenPlFormValues> &
   Partial<ManajemenCplFormValues> & {
      pemetaan_pl_cpl?: PemetaanPlCpl;
      pemetaan_cpl_mk?: {
         id_matakuliah: string;
         kode_mk: string;
         nama_mk: string;
         semester: string;
         sks_mk: string;
         pemetaan: {
            id_manajemen_capaian: string;
            id_matakuliah: string;
            id_manajemen_cpl: string;
            id_tahun_kurikulum: string;
            is_digunakan: IyaTidak;
         }[];
      }[];
   };

export const initDefaultValue = (tab: string) => {
   switch (tab) {
      case "manajemen-pl":
         return { ...manajemenPlFormDefaults };
      case "manajemen-cpl":
         return { ...manajemenCplFormDefaults };
      case "pemetaan-pl-cpl":
         return { pemetaan_pl_cpl: {} };
      case "pemetaan-cpl-mk":
         return { pemetaan_cpl_mk: [] };

      default:
         return {};
   }
};

export const defaultParams = {
   search: "",
   id_tahun_kurikulum: "",
   id_program_studi: "",
};

export type Params = typeof defaultParams;

export interface FilterParams {
   params: Params;
   search: string;
   handleSearch: () => void;
   setSearch: Dispatch<SetStateAction<string>>;
   setParams: Dispatch<SetStateAction<Params>>;
}

export interface ContentOptions {
   tahun_kurikulum?: TahunKurikulum[];
   program_studi?: ProgramStudi[];
}

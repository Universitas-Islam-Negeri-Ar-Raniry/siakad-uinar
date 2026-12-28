import { BookOpen, Calendar, FileText, type LucideIcon } from "lucide-react";
import { type ComponentType, lazy } from "react";

const TahunKurikulum = lazy(() =>
   import("./detail/[id]/tahun-kurikulum").then((module) => ({
      default: module.TahunKurikulum,
   })),
);

type TabMenu = {
   value: string;
   label: string;
   icon: LucideIcon;
   component?: ComponentType<{
      id: string;
      endpoint: string;
      editForms: boolean;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      form: any;
   }>;
   disabled?: boolean;
};

export const tabsMenus: TabMenu[] = [
   { value: "tahun-kurikulum", label: "Tahun Kurikulum", icon: Calendar, component: TahunKurikulum },
   { value: "cpl-umum", label: "CPL Umum", icon: BookOpen, component: undefined },
   { value: "", label: "Ketentuan Akademik", icon: FileText, disabled: true },
];

export type ObeDataRow = {
   jenis: boolean;
   cpl: string;
   cpmk: string;
};

export const defaultValues = {
   obe: {} as Record<string, ObeDataRow>,
};

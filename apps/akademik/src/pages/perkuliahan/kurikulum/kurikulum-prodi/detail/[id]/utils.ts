import { matakuliahKurikulumFormDefaults, type MatakuliahKurikulum } from "@/lib/types/matakuliah_kurikulum";
import type { MatakuliahPrasyaratFormValues } from "@/lib/types/matakuliah_prasyarat";
import { parentPrasyaratFormDefaults } from "@/lib/types/parent_prasyarat";
import type { PredikatKelulusanFormValues } from "@/lib/types/predikat_kelulusan";
import { Award, BookOpen, GitCompareArrows, Scale } from "lucide-react";

export const endpoint = "/perkuliahan/kurikulum/kurikulum-prodi";

export interface PrasyaratMatakuliahKurikulumFormValue {
   id: string;
   semester: number;
   id_jenis_syarat_matkul_prasyarat: string;
   checked: boolean;
   matakuliah: {
      kode: string;
      nama: string;
      sks: number;
   };
}

export interface MatakuliahKurikulumDetail extends MatakuliahKurikulum {
   matakuliah_kurikulum: MatakuliahKurikulum[];
}

export const detailTabsMenu = [
   { value: "matakuliah-kurikulum", label: "Mata Kuliah Kurikulum", icon: BookOpen, endpoint: `${endpoint}/matakuliah-kurikulum` },
   { value: "skala-nilai", label: "Skala Nilai", icon: Scale, endpoint: `${endpoint}/skala-nilai` },
   {
      value: "ekivalensi-mata-kuliah",
      label: "Ekivalensi Mata Kuliah",
      icon: GitCompareArrows,
      endpoint: `${endpoint}/ekivalensi-matakuliah`,
   },
   { value: "predikat-kelulusan", label: "Predikat Kelulusan", icon: Award, endpoint: `${endpoint}/predikat-kelulusan` },
];

export interface MatakuliahPrasyaratFormState {
   id_matakuliah_kurikulum: string;
   matakuliah_prasyarat: { id: number; jenis: string }[];
}

export const formDefaultValues = (tabActive: string) => {
   switch (tabActive) {
      case "matakuliah-kurikulum":
         return {
            ...matakuliahKurikulumFormDefaults,
            matakuliah: { value: "", label: "" },
            parent_prasyarat: {
               ...parentPrasyaratFormDefaults,
               matakuliah_prasyarat: [] as MatakuliahPrasyaratFormValues[],
            },
            konsentrasi: [] as { id: string; nama: string; checked: boolean }[],
            prasyarat: [] as PrasyaratMatakuliahKurikulumFormValue[],
         };
      case "matakuliah-kurikulum-prasyarat":
         return {
            id_matakuliah_kurikulum: "",
            matakuliah_prasyarat: [] as { id: number; jenis: string }[],
         } satisfies MatakuliahPrasyaratFormState;
      case "predikat-kelulusan":
         return {
            id_kurikulum_prodi: "" as string,
            predikat_kelulusan: [] as PredikatKelulusanFormValues[],
         };
   }
};

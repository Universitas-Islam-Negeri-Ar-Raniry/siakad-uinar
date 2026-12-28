import type { KelasKuliahFormValues } from "@/lib/types/kelas_kuliah";
import type { KelasKuliahDosenPengajarFormValues } from "@/lib/types/kelas_kuliah_dosen_pengajar";
import type { MatakuliahFormValues } from "@/lib/types/matakuliah";
import type { PeriodeFormValues } from "@/lib/types/periode";
import type { ProgramStudi, ProgramStudiFormValues } from "@/lib/types/program_studi";
import type { SkalaNilaiFormValues } from "@/lib/types/skala_nilai";
import type { SkalaNilaiKurikulumFormValues } from "@/lib/types/skala_nilai_kurikulum";
import type { TahunKurikulum, TahunKurikulumFormValues } from "@/lib/types/tahun_kurikulum";
import type { TingkatPendFormValues } from "@/lib/types/tingkat_pend";
import type { Dispatch, SetStateAction } from "react";

export const endpoint = "/perkuliahan/kelas/pemutihan-nilai";

export type FilterParams = "search" | "id_program_studi" | "id_tahun_kurikulum" | "id_periode";

export interface FilterPencarian {
   pencarian?: string;
   setPencarian?: Dispatch<SetStateAction<string>>;
   setParams?: Dispatch<SetStateAction<Partial<Record<FilterParams, string>>>>;
   handleSearch?: () => void;
   params?: Partial<Record<FilterParams, string>>;
}

export interface ContentOptions {
   program_studi: ProgramStudi[];
   kurikulum: TahunKurikulum[];
}

export interface KelasKuliahFormValuesRow extends KelasKuliahFormValues {
   id: string;
   tahun_kurikulum: TahunKurikulumFormValues & {
      skala_nilai_kurikulum: Array<
         SkalaNilaiKurikulumFormValues & {
            skala_nilai: SkalaNilaiFormValues;
         }
      >;
   };
   periode: PeriodeFormValues;
   matakuliah: MatakuliahFormValues;
   program_studi: ProgramStudiFormValues & {
      tingkat_pend: TingkatPendFormValues;
   };
   kelas_kuliah_dosen_pengajar: KelasKuliahDosenPengajarFormValues[];
   checked: boolean;
}

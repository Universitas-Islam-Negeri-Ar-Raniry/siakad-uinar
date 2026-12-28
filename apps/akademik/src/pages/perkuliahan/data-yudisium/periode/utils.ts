import type { Periode } from "@/lib/types/periode";
import { periodeYudisiumFormDefaults, type PeriodeYudisiumFormValues } from "@/lib/types/periode_yudisium";
import type { ProgramStudi } from "@/lib/types/program_studi";
import type { ProgramStudiYudisiumFormValues } from "@/lib/types/program_studi_yudisium";
import type { Dispatch, SetStateAction } from "react";

export const endpoint = "/perkuliahan/data-yudisium/periode";

export type ProgramStudiYudisiumPayload = Omit<ProgramStudiYudisiumFormValues, "id_periode_yudisium"> & {
   checked: boolean;
   nama: string;
   tingkat_pend: {
      jenjang: string;
   };
   id_fakultas: string;
   fakultas: {
      nama: string;
   };
};

interface AppFormValues extends PeriodeYudisiumFormValues {
   program_studi_yudisium: ProgramStudiYudisiumPayload[];
}

export const appformValues = {
   ...periodeYudisiumFormDefaults,
   program_studi_yudisium: [],
} as AppFormValues;

export interface FilterContentOptions {
   periode: Periode[];
}

export interface FormsContentOptions {
   periode: Periode[];
   program_studi: ProgramStudi[];
}

export const defaultParams = {
   search: "",
   id_periode: "",
   status: "",
   predikat_otomatis: "",
};

export type Params = typeof defaultParams;

export interface FilterParams {
   params: Params;
   search: string;
   handleSearch: () => void;
   setSearch: Dispatch<SetStateAction<string>>;
   setParams: Dispatch<SetStateAction<Params>>;
}

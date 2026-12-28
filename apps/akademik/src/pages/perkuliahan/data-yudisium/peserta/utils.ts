import type { PeriodeYudisium } from "@/lib/types/periode_yudisium";
import { pesertaYudisiumFormDefaults, type PesertaYudisiumFormValues } from "@/lib/types/peserta_yudisium";
import type { Dispatch, SetStateAction } from "react";

export const endpoint = "/perkuliahan/data-yudisium/peserta";

type AppFormsValues = PesertaYudisiumFormValues;

export const appFormValues = {
   ...pesertaYudisiumFormDefaults,
} as AppFormsValues;

export interface FormsContentOptions {
   periode_yudisium: PeriodeYudisium[];
}

export interface SelectedOptions {
   value: string;
   label: string;
   ipk?: string;
}

export const defaultParams = {
   search: "",
   id_periode_yudisium: "",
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
   periode_yudisium: PeriodeYudisium[];
}

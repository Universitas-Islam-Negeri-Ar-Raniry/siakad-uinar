import type { Periode } from "@/lib/types/periode";
import type { TingkatPend } from "@/lib/types/tingkat_pend";
import type { Dispatch, SetStateAction } from "react";

export const endpoint = "/perkuliahan/kuesioner/jawaban";

export interface ContentOptionsForms {
   tingkat_pend: TingkatPend[];
   periode_aktif: { id_periode: number };
}

export interface ContentOptions {
   tingkat_pend: TingkatPend[];
   periode: Periode[];
}

export const defaultParams = {
   search: "",
   id_periode: "",
   id_tingkat_pend: "",
};

export type Params = typeof defaultParams;

export interface FilterParams {
   params: Params;
   search: string;
   handleSearch: () => void;
   setSearch: Dispatch<SetStateAction<string>>;
   setParams: Dispatch<SetStateAction<Params>>;
}

export const salinDataDefaultValues = {
   id_periode_sumber: "",
   id_tingkat_pend_sumber: "",
   id_periode_target: "",
   id_tingkat_pend_target: "",
};

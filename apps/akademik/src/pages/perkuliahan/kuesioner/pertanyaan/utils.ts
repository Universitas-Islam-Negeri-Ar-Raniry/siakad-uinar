import type { KategoriEdom } from "@/lib/types/kategori_edom";
import type { Periode } from "@/lib/types/periode";
import type { TingkatPend } from "@/lib/types/tingkat_pend";
import type { Dispatch, SetStateAction } from "react";

export const endpoint = "/perkuliahan/kuesioner/pertanyaan";

export interface ContentOptionsForms {
   periode: Periode;
   kategori_edom: KategoriEdom[];
   tingkat_pend: TingkatPend[];
}

export const defaultParams = {
   search: "",
   id_periode: "",
   id_kategori_edom: "",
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

export interface ContentOptions {
   kategori_edom: KategoriEdom[];
   periode: Periode[];
   tingkat_pend: TingkatPend[];
}

export const salinDataDefaultValues = {
   id_periode_sumber: "",
   id_kategori_edom_sumber: "",
   id_tingkat_pend_sumber: "",
   id_periode_target: "",
   id_kategori_edom_target: "",
   id_tingkat_pend_target: "",
};

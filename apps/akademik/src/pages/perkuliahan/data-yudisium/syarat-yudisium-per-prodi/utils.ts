import type { Fakultas } from "@/lib/types/fakultas";
import type { Periode } from "@/lib/types/periode";
import type { ProgramStudi } from "@/lib/types/program_studi";
import type { SyaratYudisium } from "@/lib/types/syarat_yudisium";
import { syaratYudisiumMasterFormDefaults, type SyaratYudisiumMasterFormValues } from "@/lib/types/syarat_yudisium_master";
import { type SyaratYudisiumPerProdiFormValues } from "@/lib/types/syarat_yudisium_per_prodi";
import type { Dispatch, SetStateAction } from "react";

export const endpoint = "/perkuliahan/data-yudisium/syarat-yudisium-per-prodi";

type AppFormsValues = {
   syarat: SyaratYudisiumPerProdiFormValues[];
   id_fakultas: string;
   id_program_studi: string;
} & SyaratYudisiumMasterFormValues;

export const appFormsValues = {
   ...syaratYudisiumMasterFormDefaults,
   syarat: [],
   id_fakultas: "",
   id_program_studi: "",
} as AppFormsValues;

export interface ContentOptionsForms {
   fakultas: Fakultas[];
   periode: Periode[];
   program_studi: ProgramStudi[];
   syarat_yudisium: SyaratYudisium[];
}

export const defaultParams = {
   search: "",
};

export type Params = typeof defaultParams;

export interface FilterParams {
   search: string;
   handleSearch: () => void;
   setSearch: Dispatch<SetStateAction<string>>;
}

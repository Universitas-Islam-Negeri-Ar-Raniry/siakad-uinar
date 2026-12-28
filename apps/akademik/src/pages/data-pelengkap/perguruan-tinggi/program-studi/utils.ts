import type { Fakultas } from "@/lib/types/fakultas";
import type { Dispatch, SetStateAction } from "react";

export const endpoint = "/data-pelengkap/perguruan-tinggi/program-studi";

export const defaultParams = {
   search: "",
   id_fakultas: "",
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
   fakultas?: Fakultas[];
}

/** uuid tetap BAN-PT di lembaga_akreditasi; Kelompok Prodi dan Kebutuhan Lulusan wajib bila lembaga ini dipilih. */
export const ID_LEMBAGA_AKREDITASI_BAN_PT = "562d58ea-ca83-4273-85ae-12cb650561e1";

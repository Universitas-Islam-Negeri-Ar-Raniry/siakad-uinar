import type { Periode } from "@/lib/types/periode";
import type { ProgramStudi } from "@/lib/types/program_studi";
import type { StatusMahasiswa } from "@/lib/types/status_mahasiswa";
import type { Dispatch, SetStateAction } from "react";

export const endpoint = "/perkuliahan/administrasi/konversi-nilai";

export const defaultParams = {
   search: "",
   id_periode: "",
   id_program_studi: "",
   id_status_mahasiswa: "",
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
   periode: Periode[];
   program_studi: ProgramStudi[];
   status_mahasiswa: StatusMahasiswa[];
}

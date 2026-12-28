import type { Fakultas } from "@/lib/types/fakultas";
import type { Periode } from "@/lib/types/periode";
import type { ProgramStudi } from "@/lib/types/program_studi";
import type { Dispatch, SetStateAction } from "react";

export const endpoint = "/perkuliahan/administrasi/evaluasi-mahasiswa";

export interface EvaluasiMahasiswa {
   id: string;
   nim: string;
   nama_mahasiswa: string;
   id_prodi: string;
   jenjang_prodi: string;
   nama_prodi: string;
   id_fakultas: string;
   nama_fakultas: string;
   id_periode_masuk: string;
   periode_masuk: string;
   lama_studi: string;
   masa_studi: string;
   max_studi: string;
   semester: string;
   ipk_lulus: string;
   total_sks_lulus: string;
}

export const defaultParams = {
   search: "",
   id_prodi: "",
   id_fakultas: "",
   id_periode_masuk: "",
   status: "",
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
   periode?: Periode[];
   program_studi?: ProgramStudi[];
   fakultas?: Fakultas[];
}

import type { Fakultas } from "@/lib/types/fakultas";
import type { Periode } from "@/lib/types/periode";
import type { ProgramStudi } from "@/lib/types/program_studi";
import type { Dispatch, SetStateAction } from "react";

export const endpoint = "/perkuliahan/kelas/rekap-penggunaan-ruang";

export type Params = Record<"search" | "id_periode" | "id_fakultas" | "id_program_studi", string>;

export interface FilterParams {
   params: Params;
   search: string;
   handleSearch: () => void;
   setSearch: Dispatch<SetStateAction<string>>;
   setParams: Dispatch<SetStateAction<Params>>;
}

export const hari = [
   { key: 1, label: "Senin" },
   { key: 2, label: "Selasa" },
   { key: 3, label: "Rabu" },
   { key: 4, label: "Kamis" },
   { key: 5, label: "Jumat" },
   { key: 6, label: "Sabtu" },
   { key: 7, label: "Minggu" },
];

export interface ContentOptions {
   periode: Periode[];
   fakultas: Fakultas[];
   progam_studi: ProgramStudi[];
}

import type { Periode } from "@/lib/types/periode";

export const endpoint = "/perkuliahan/administrasi/pembimbing-akademik";

export interface ContentOptions {
   periode: Periode[];
   angkatan: { angkatan: number }[];
}

export interface FilterParams extends ContentOptions {
   search: string;
   setSearch: React.Dispatch<React.SetStateAction<string>>;
   handleSearch: () => void;
   params: Record<string, string>;
   setParams: React.Dispatch<React.SetStateAction<Record<string, string>>>;
}

import type { JenisKeluar } from "@/lib/types/jenis_keluar";
import type { Periode } from "@/lib/types/periode";
import type { ProgramStudi } from "@/lib/types/program_studi";

export const endpoint = "/perkuliahan/administrasi/mahasiswa-keluar";

export interface ContentOptions {
   jenis_keluar: JenisKeluar[];
   periode: Periode[];
   program_studi?: ProgramStudi[];
   angkatan?: { angkatan: number }[];
}

export interface FilterParams {
   search: string;
   setSearch: React.Dispatch<React.SetStateAction<string>>;
   handleSearch: () => void;
   params: Record<string, string>;
   setParams: React.Dispatch<React.SetStateAction<Record<string, string>>>;
}

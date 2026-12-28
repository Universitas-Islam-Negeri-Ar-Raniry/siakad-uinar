import type { PerguruanTinggi } from "@/lib/types/perguruan_tinggi";
import type { ProgramStudi } from "@/lib/types/program_studi";
import type { RiwayatPendidikan } from "@/lib/types/riwayat_pendidikan";
import type { Dispatch, SetStateAction } from "react";

export const endpoint = "/kemahasiswaan/skpi/skpi-mahasiswa";

export interface ContentOptions {
   program_studi?: ProgramStudi[];
}

export const defaultParams = {
   search: "",
   id_program_studi: "",
};

export type Params = typeof defaultParams;

export interface FilterParams {
   params: Params;
   search: string;
   handleSearch: () => void;
   setSearch: Dispatch<SetStateAction<string>>;
   setParams: Dispatch<SetStateAction<Params>>;
}

export type DatatableRow = RiwayatPendidikan & {
   _count: {
      tugas_akhir: number;
   };
   kurikulum_prodi: {
      wajib: number;
      pilihan: number;
      total: number;
   };
   matkul_wajib_diambil: number;
   matkul_wajib_belum_diambil: number;
   matkul_tidak_lulus: number;
};

export type DetailContent = RiwayatPendidikan & {
   pt: PerguruanTinggi;
};

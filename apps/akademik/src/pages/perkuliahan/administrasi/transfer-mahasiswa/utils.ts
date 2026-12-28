import type { LulusDoFormValues } from "@/lib/types/lulus_do";
import type { MatakuliahKonversi, MatakuliahKonversiFormValues } from "@/lib/types/matakuliah_konversi";
import type { MatakuliahKurikulum } from "@/lib/types/matakuliah_kurikulum";
import type { Periode } from "@/lib/types/periode";
import type { ProgramStudi } from "@/lib/types/program_studi";
import type { RiwayatPendidikan } from "@/lib/types/riwayat_pendidikan";
import type { SkalaNilaiKurikulum } from "@/lib/types/skala_nilai_kurikulum";
import type { Dispatch, SetStateAction } from "react";

export const endpoint = "/perkuliahan/administrasi/transfer-mahasiswa";

interface AppFormValues extends LulusDoFormValues {
   nim_baru: string;
   id_prodi_tujuan: string;
   id_tahun_kurikulum: string;
   id_program_studi: string;
   matakuliah_konversi: Array<
      MatakuliahKonversiFormValues & {
         id: string;
         id_skala_nilai: string;
      }
   >;
}

export const appFormValues = {} as AppFormValues;

export interface ContentOptionsForms {
   program_studi: ProgramStudi[];
   periode: Periode;
}

export interface ContentDetail extends RiwayatPendidikan {
   matakuliah_konversi: MatakuliahKonversi[];
}

export interface ContentOptionsFormsDetail {
   skala_nilai_kurikulum: SkalaNilaiKurikulum[];
   matakuliah_kurikulum: MatakuliahKurikulum[];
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

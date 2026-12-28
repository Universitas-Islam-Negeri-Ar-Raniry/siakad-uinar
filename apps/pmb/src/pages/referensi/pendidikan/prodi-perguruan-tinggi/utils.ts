import type { Dispatch, SetStateAction } from "react";
import { allProdiFormDefaults, transformAllProdi, type AllProdiFormValues } from "@/lib/types/all_prodi";
import type { JenjangPend } from "@/lib/types/jenjang_pend";

export const endpoint = "/referensi/pendidikan/prodi-perguruan-tinggi";

type AppDefaultValues = AllProdiFormValues;

export const defaultValues = {
   ...allProdiFormDefaults,
} as AppDefaultValues;

/** Hanya field yang boleh diubah; data perguruan tinggi tidak dikirim. */
export const transformPayload = (payload: AppDefaultValues) => {
   const { kode_program_studi, nama_program_studi, status, id_jenjang_pendidikan } = payload;

   return {
      ...transformAllProdi({
         kode_program_studi: kode_program_studi.trim(),
         nama_program_studi: nama_program_studi.trim(),
         status: status.trim(),
         id_jenjang_pendidikan,
      }),
   };
};

/** Jenjang program studi memakai kode PDDikti dari `jenjang_pend` (20 = D1 … 41 = S3 Terapan). */
export interface ContentOptions {
   jenjang_pend?: Pick<JenjangPend, "id" | "nama">[];
}

export const defaultParams = {
   search: "",
};

export type Params = typeof defaultParams;

export interface FilterParams {
   params: Params;
   search: string;
   handleSearch: () => void;
   setSearch: Dispatch<SetStateAction<string>>;
   setParams: Dispatch<SetStateAction<Params>>;
}

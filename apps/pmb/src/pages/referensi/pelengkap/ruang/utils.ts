import type { Fakultas } from "@/lib/types/fakultas";
import type { ProgramStudi } from "@/lib/types/program_studi";
import type { TingkatPend } from "@/lib/types/tingkat_pend";
import { ruangKuliahFormDefaults, transformRuangKuliah, type RuangKuliahFormValues } from "@/lib/types/ruang_kuliah";
import { omitKeys } from "@/lib/utils";
import { useMemo, type Dispatch, type SetStateAction } from "react";

export const endpoint = "/referensi/pelengkap/ruang";

type AppDefaultValues = RuangKuliahFormValues;

export const defaultValues = {
   ...ruangKuliahFormDefaults,
} as AppDefaultValues;

/** Kolom audit diisi oleh server, sehingga tidak ikut dikirim. */
export const transformPayload = (payload: AppDefaultValues) => {
   return {
      ...transformRuangKuliah({ ...omitKeys(payload, ["create_at", "update_at", "user_modified"]) }),
   };
};

export interface ContentOptions {
   fakultas?: Pick<Fakultas, "id" | "nama">[];
   program_studi?: (Pick<ProgramStudi, "id" | "nama" | "id_fakultas"> & {
      tingkat_pend?: Pick<TingkatPend, "jenjang"> | null;
   })[];
}

/** Label program studi diawali jenjang, mis. "S1 Teknik Informatika". */
export const labelProgramStudi = (prodi?: { nama?: string | null; tingkat_pend?: Pick<TingkatPend, "jenjang"> | null } | null) =>
   [prodi?.tingkat_pend?.jenjang, prodi?.nama].filter(Boolean).join(" ");

export type Option = { value: string; label: string };
export type ProgramStudiOption = Option & { id_fakultas: string };

/** Opsi fakultas dan program studi dari `${endpoint}/form-options`. */
export const useRuangOptions = (contentOptions?: ContentOptions | null) => {
   return useMemo(
      () => ({
         optionsFakultas: (contentOptions?.fakultas ?? []).map((item) => ({ value: String(item.id), label: item.nama })),
         optionsProgramStudi: (contentOptions?.program_studi ?? []).map((item) => ({
            value: String(item.id),
            label: labelProgramStudi(item),
            id_fakultas: String(item.id_fakultas),
         })),
      }),
      [contentOptions],
   );
};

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

import type { Dispatch, SetStateAction } from "react";
import { allPtFormDefaults, type AllPtFormValues } from "@/lib/types/all_pt";

export const endpoint = "/referensi/pendidikan/perguruan-tinggi";

type AppDefaultValues = AllPtFormValues;

export const defaultValues = {
   ...allPtFormDefaults,
} as AppDefaultValues;

/** Seluruh field berupa teks; string kosong dinormalisasi menjadi `null` oleh backend. */
export const transformPayload = (payload: AppDefaultValues) => {
   return {
      kode: payload.kode.trim(),
      nama: payload.nama.trim(),
      nama_singkat: payload.nama_singkat.trim(),
   };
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

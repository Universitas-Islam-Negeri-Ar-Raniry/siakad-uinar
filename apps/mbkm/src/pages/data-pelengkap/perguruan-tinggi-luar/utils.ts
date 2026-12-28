import { allPtFormDefaults, type AllPtFormValues } from "@/lib/types/all_pt";
import type { Dispatch, SetStateAction } from "react";

export const endpoint = "/data-pelengkap/perguruan-tinggi-luar";

type AppDefaultValues = AllPtFormValues;

export const defaultValues = {
   ...allPtFormDefaults,
} as AppDefaultValues;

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
   search: string;
   handleSearch: () => void;
   setSearch: Dispatch<SetStateAction<string>>;
}

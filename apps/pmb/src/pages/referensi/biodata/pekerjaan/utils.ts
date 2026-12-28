import type { Dispatch, SetStateAction } from "react";
import { pekerjaanFormDefaults, type PekerjaanFormValues } from "@/lib/types/pekerjaan";

export const endpoint = "/referensi/biodata/pekerjaan";

type AppDefaultValues = PekerjaanFormValues;

export const defaultValues = {
   ...pekerjaanFormDefaults,
} as AppDefaultValues;

export const transformPayload = (payload: AppDefaultValues) => {
   return {
      nama: payload.nama.trim(),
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

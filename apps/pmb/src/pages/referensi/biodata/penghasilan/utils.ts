import type { Dispatch, SetStateAction } from "react";
import { penghasilanFormDefaults, type PenghasilanFormValues } from "@/lib/types/penghasilan";

export const endpoint = "/referensi/biodata/penghasilan";

type AppDefaultValues = PenghasilanFormValues;

export const defaultValues = {
   ...penghasilanFormDefaults,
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

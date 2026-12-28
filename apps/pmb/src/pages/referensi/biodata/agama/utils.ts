import type { Dispatch, SetStateAction } from "react";
import { agamaFormDefaults, type AgamaFormValues } from "@/lib/types/agama";

export const endpoint = "/referensi/biodata/agama";

type AppDefaultValues = AgamaFormValues;

export const defaultValues = {
   ...agamaFormDefaults,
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

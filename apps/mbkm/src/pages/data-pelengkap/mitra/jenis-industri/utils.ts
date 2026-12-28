import { jenisIndustriFormDefaults, transformJenisIndustri, type JenisIndustriFormValues } from "@/lib/types/jenis_industri";
import type { Dispatch, SetStateAction } from "react";

export const endpoint = "/data-pelengkap/mitra/jenis-industri";

type AppDefaultValues = JenisIndustriFormValues;

export const defaultValues = {
   ...jenisIndustriFormDefaults,
} as AppDefaultValues;

export const transformPayload = (payload: AppDefaultValues) => {
   return {
      ...transformJenisIndustri({ ...payload }),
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

import type { Dispatch, SetStateAction } from "react";
import { komposisiSeleksiFormDefaults, transformKomposisiSeleksi, type KomposisiSeleksiFormValues } from "@/lib/types/komposisi_seleksi";

export const endpoint = "/referensi/seleksi/komposisi-seleksi";

type AppDefaultValues = KomposisiSeleksiFormValues;

export const defaultValues = {
   ...komposisiSeleksiFormDefaults,
} as AppDefaultValues;

export const transformPayload = (payload: AppDefaultValues) => {
   return {
      ...transformKomposisiSeleksi({ ...payload }),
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

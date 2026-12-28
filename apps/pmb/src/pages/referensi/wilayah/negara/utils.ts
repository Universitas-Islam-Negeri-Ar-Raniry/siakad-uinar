import type { Dispatch, SetStateAction } from "react";
import { negaraFormDefaults, type NegaraFormValues } from "@/lib/types/negara";

export const endpoint = "/referensi/wilayah/negara";

type AppDefaultValues = NegaraFormValues;

export const defaultValues = {
   ...negaraFormDefaults,
} as AppDefaultValues;

/** Hanya `nama` yang dapat diubah; kode negara (PK) tidak dikirim. */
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

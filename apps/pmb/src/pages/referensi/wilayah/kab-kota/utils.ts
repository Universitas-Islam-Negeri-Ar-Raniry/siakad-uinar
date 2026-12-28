import type { Dispatch, SetStateAction } from "react";
import { wilayahFormDefaults, type WilayahFormValues } from "@/lib/types/wilayah";

export const endpoint = "/referensi/wilayah/kab-kota";

type AppDefaultValues = WilayahFormValues;

export const defaultValues = {
   ...wilayahFormDefaults,
} as AppDefaultValues;

/** Hanya `nama` yang dapat diubah; kode, provinsi induk, dan level wilayah tidak dikirim. */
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

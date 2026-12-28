import type { Dispatch, SetStateAction } from "react";
import { jasAlmamaterFormDefaults, type JasAlmamaterFormValues } from "@/lib/types/jas_almamater";

export const endpoint = "/referensi/biodata/jas-almamater";

type AppDefaultValues = JasAlmamaterFormValues;

export const defaultValues = {
   ...jasAlmamaterFormDefaults,
} as AppDefaultValues;

/** Hanya `kode` dan `nama` yang dikirim; kolom audit diisi oleh backend. */
export const transformPayload = (payload: AppDefaultValues) => {
   return {
      kode: payload.kode.trim(),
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

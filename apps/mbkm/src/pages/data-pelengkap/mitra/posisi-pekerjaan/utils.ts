import { posisiPekerjaanFormDefaults, transformPosisiPekerjaan, type PosisiPekerjaanFormValues } from "@/lib/types/posisi_pekerjaan";
import type { Dispatch, SetStateAction } from "react";

export const endpoint = "/data-pelengkap/mitra/posisi-pekerjaan";

type AppDefaultValues = PosisiPekerjaanFormValues;

export const defaultValues = {
   ...posisiPekerjaanFormDefaults,
} as AppDefaultValues;

export const transformPayload = (payload: AppDefaultValues) => {
   return {
      ...transformPosisiPekerjaan({ ...payload }),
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

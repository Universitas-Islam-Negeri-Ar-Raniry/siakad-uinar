import type { Dispatch, SetStateAction } from "react";
import type { JenjangPend } from "@/lib/types/jenjang_pend";
import { jenisInstitusiFormDefaults, transformJenisInstitusi, type JenisInstitusiFormValues } from "@/lib/types/jenis_institusi";

export const endpoint = "/referensi/pendidikan/jenis-institusi";

type AppDefaultValues = JenisInstitusiFormValues;

export const defaultValues = {
   ...jenisInstitusiFormDefaults,
} as AppDefaultValues;

export const transformPayload = (payload: AppDefaultValues) => {
   return {
      ...transformJenisInstitusi({ ...payload }),
   };
};

export interface ContentOptions {
   jenjang_pend?: Pick<JenjangPend, "id" | "nama">[];
}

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

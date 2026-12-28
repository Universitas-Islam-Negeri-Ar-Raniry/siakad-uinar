import type { Dispatch, SetStateAction } from "react";
import type { JalurMasuk } from "@/lib/types/jalur_masuk";
import type { JenisPendaftaran } from "@/lib/types/jenis_pendaftaran";
import { jalurPendaftaranFormDefaults, transformJalurPendaftaran, type JalurPendaftaranFormValues } from "@/lib/types/jalur_pendaftaran";

export const endpoint = "/referensi/pendaftar/jalur-pendaftaran";

type AppDefaultValues = JalurPendaftaranFormValues;

export const defaultValues = {
   ...jalurPendaftaranFormDefaults,
} as AppDefaultValues;

export const transformPayload = (payload: AppDefaultValues) => {
   return {
      ...transformJalurPendaftaran({ ...payload }),
   };
};

export interface ContentOptions {
   jalur_masuk?: Pick<JalurMasuk, "id" | "nama">[];
   jenis_pendaftaran?: Pick<JenisPendaftaran, "id" | "nama">[];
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

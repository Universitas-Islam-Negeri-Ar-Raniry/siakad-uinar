import {
   jenisAktivitasMahasiswaFormDefaults,
   transformJenisAktivitasMahasiswa,
   type JenisAktivitasMahasiswaFormValues,
} from "@/lib/types/jenis_aktivitas_mahasiswa";
import type { Dispatch, SetStateAction } from "react";

export const endpoint = "/data-pelengkap/jenis-aktivitas";

type AppDefaultValues = JenisAktivitasMahasiswaFormValues;

export const defaultValues = {
   ...jenisAktivitasMahasiswaFormDefaults,
} as AppDefaultValues;

export const transformPayload = (payload: AppDefaultValues) => {
   return {
      ...transformJenisAktivitasMahasiswa({ ...payload }),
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

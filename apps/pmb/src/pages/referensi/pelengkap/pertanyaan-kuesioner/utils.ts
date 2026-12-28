import { iya_tidak } from "@/lib/types/iya_tidak";
import { jenis_pertanyaan_pmb } from "@/lib/types/jenis_pertanyaan_pmb";
import { kuesionerPmbFormDefaults, transformKuesionerPmb, type KuesionerPmbFormValues } from "@/lib/types/kuesioner_pmb";
import {
   pilihanJawabanKuesionerPmbFormDefaults,
   transformPilihanJawabanKuesionerPmb,
   type PilihanJawabanKuesionerPmbFormValues,
} from "@/lib/types/pilihan_jawaban_kuesioner_pmb";
import { enumToLabel, formatNumber, omitKeys } from "@/lib/utils";
import { FileText, ListChecks } from "lucide-react";
import type { Dispatch, SetStateAction } from "react";

export const endpoint = "/referensi/pelengkap/pertanyaan-kuesioner";

type AppDefaultValues = KuesionerPmbFormValues;

export const defaultValues = {
   ...kuesionerPmbFormDefaults,
} as AppDefaultValues;

/** Kolom audit diisi oleh server, sehingga tidak ikut dikirim. */
export const transformPayload = (payload: AppDefaultValues) => {
   return {
      ...transformKuesionerPmb({ ...omitKeys(payload, ["create_at", "update_at", "user_modified"]) }),
   };
};

export const optionsJenisPertanyaan = Object.values(jenis_pertanyaan_pmb).map((item) => ({
   value: item,
   label: enumToLabel(item),
}));

export const optionsWajib = Object.values(iya_tidak).map((value) => ({
   value,
   label: enumToLabel(value),
}));

/** Poin kosong ditampilkan sebagai "-"; Decimal dari API bisa berupa string. */
export const labelPoin = (value?: number | string | null) =>
   value === undefined || value === null || value === "" ? "-" : formatNumber(value);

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

export const DETAIL_TABS_MENUS = [
   {
      label: "Data Pertanyaan",
      value: "data-pertanyaan",
      icon: FileText,
   },
   {
      label: "Jawaban",
      value: "jawaban",
      icon: ListChecks,
   },
] as const;

export type DetailTabsValueItems = (typeof DETAIL_TABS_MENUS)[number]["value"];

/** Tab aktif dibaca dari hash URL (mis. `#jawaban`); hash tidak dikenal kembali ke tab pertama. */
export const getDetailTabFromHash = (hash: string): DetailTabsValueItems => {
   const value = hash.replace(/^#/, "");
   return DETAIL_TABS_MENUS.find((item) => item.value === value)?.value ?? DETAIL_TABS_MENUS[0].value;
};

/*
|--------------------------------------------------------------------------
| PILIHAN JAWABAN
|--------------------------------------------------------------------------
*/

export const jawabanEndpoint = `${endpoint}/jawaban`;

type JawabanFormValues = PilihanJawabanKuesionerPmbFormValues;

export const jawabanDefaultValues = {
   ...pilihanJawabanKuesionerPmbFormDefaults,
} as JawabanFormValues;

/** `id_kuesioner_pmb` diambil dari pertanyaan yang sedang dibuka; kolom audit diisi oleh server. */
export const transformJawabanPayload = (payload: JawabanFormValues, id_kuesioner_pmb: string) => {
   return {
      ...transformPilihanJawabanKuesionerPmb({ ...omitKeys(payload, ["create_at", "update_at", "user_modified"]) }),
      id_kuesioner_pmb,
   };
};

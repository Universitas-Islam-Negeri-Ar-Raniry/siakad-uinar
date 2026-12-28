import type { Dispatch, SetStateAction } from "react";
import type { JenjangPend } from "@/lib/types/jenjang_pend";
import type { TingkatPend } from "@/lib/types/tingkat_pend";

export const endpoint = "/referensi/pendidikan/pemetaan-jenjang";

type JenjangPendOption = Pick<JenjangPend, "id" | "nama">;

export type PemetaanJenjang = Pick<TingkatPend, "id" | "jenjang" | "keterangan"> & {
   tingkat_pend_jenjang_pend: { jenjang_pend: JenjangPendOption }[];
};

export interface PemetaanJenjangFormValues {
   id_jenjang_pend: number[];
}

export const defaultValues: PemetaanJenjangFormValues = {
   id_jenjang_pend: [],
};

export const mapPemetaanJenjangToFormValues = (value: PemetaanJenjang): PemetaanJenjangFormValues => ({
   id_jenjang_pend: value.tingkat_pend_jenjang_pend.map((item) => item.jenjang_pend.id),
});

export interface ContentOptions {
   jenjang_pend?: JenjangPendOption[];
}

/** Kelompok jenjang pendidikan berdasarkan rentang kode PDDikti, agar daftar centang mudah dipindai. */
const KELOMPOK_JENJANG = [
   { label: "Pendidikan Dasar & Menengah", min: 0, max: 19 },
   { label: "Diploma", min: 20, max: 29 },
   { label: "Sarjana, Profesi & Spesialis 1", min: 30, max: 34 },
   { label: "Pascasarjana", min: 35, max: 49 },
] as const;

export const groupJenjangPend = (jenjangPend: JenjangPendOption[]) => {
   const groups = KELOMPOK_JENJANG.map((kelompok) => ({
      label: kelompok.label,
      items: jenjangPend.filter((item) => item.id >= kelompok.min && item.id <= kelompok.max),
   }));

   const lainnya = jenjangPend.filter((item) => !KELOMPOK_JENJANG.some((kelompok) => item.id >= kelompok.min && item.id <= kelompok.max));

   return [...groups, { label: "Lainnya", items: lainnya }].filter((group) => group.items.length > 0);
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

import {
   mapSyaratSeleksiToFormValues,
   syaratSeleksiFormDefaults,
   type SyaratSeleksi,
   type SyaratSeleksiFormValues,
} from "@/lib/types/syarat_seleksi";
import { tipe_syarat_seleksi } from "@/lib/types/tipe_syarat_seleksi";
import { enumToLabel } from "@/lib/utils";
import type { Dispatch, SetStateAction } from "react";

export const endpoint = "/referensi/seleksi/syarat-seleksi";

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

export type DetailFormValue = {
   id: string;
   nama: string;
   poin: string;
};

type AppDefaultValues = SyaratSeleksiFormValues & {
   detail: DetailFormValue[];
   file_template_upload: File | null;
};

type KelompokSyaratOption = { id: string; nama: string };

export type DetailSyaratRow = { id: string; nama: string; poin: string | number };

/** Baris tabel: data syarat beserta nama kelompok syarat dan daftar detailnya. */
export type SyaratSeleksiRow = SyaratSeleksi & {
   kelompok_syarat: KelompokSyaratOption | null;
   detail: DetailSyaratRow[];
};

/** Respons GET detail: data syarat beserta kelompok dan daftar detailnya. */
export type SyaratSeleksiWithDetail = SyaratSeleksiRow;

export interface ContentOptions {
   kelompok_syarat?: KelompokSyaratOption[];
}

export const defaultValues = {
   ...syaratSeleksiFormDefaults,
   detail: [],
   file_template_upload: null,
} as AppDefaultValues;

export const emptyDetail: DetailFormValue = { id: "", nama: "", poin: "" };

export const transformPayload = (payload: AppDefaultValues) => {
   return {
      kode: payload.kode,
      nama: payload.nama,
      poin: Number(payload.poin),
      tipe_syarat: payload.tipe_syarat,
      id_kelompok_syarat: payload.id_kelompok_syarat || null,
      detail: payload.detail.map((item) => ({
         ...(item.id ? { id: item.id } : {}),
         nama: item.nama,
         poin: Number(item.poin),
      })),
   };
};

export const mapDetailToFormValues = (content: SyaratSeleksiWithDetail): AppDefaultValues => ({
   ...defaultValues,
   ...mapSyaratSeleksiToFormValues(content),
   detail: (content.detail ?? []).map((item) => ({
      id: item.id,
      nama: item.nama,
      poin: String(item.poin ?? ""),
   })),
   file_template_upload: null,
});

export const optionsTipeSyarat = Object.values(tipe_syarat_seleksi).map((value) => ({
   value,
   label: enumToLabel(value),
}));

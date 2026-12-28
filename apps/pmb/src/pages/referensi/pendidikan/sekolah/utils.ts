import { useGetQuery } from "@/hooks/use-get-query";
import { akreditasi_sekolah } from "@/lib/types/akreditasi_sekolah";
import type { JenisSekolah } from "@/lib/types/jenis_sekolah";
import { sekolahFormDefaults, transformSekolah, type SekolahFormValues } from "@/lib/types/sekolah";
import type { Wilayah } from "@/lib/types/wilayah";
import { joinNullable, useSelectOptions } from "@/lib/utils";
import { useDeferredValue, useState, type Dispatch, type SetStateAction } from "react";

export const endpoint = "/referensi/pendidikan/sekolah";

type AppDefaultValues = SekolahFormValues;

export const defaultValues = {
   ...sekolahFormDefaults,
} as AppDefaultValues;

export const transformPayload = (payload: AppDefaultValues) => {
   return {
      ...transformSekolah({ ...payload }),
   };
};

export interface ContentOptions {
   jenis_sekolah?: Pick<JenisSekolah, "id" | "nama">[];
}

export const optionsAkreditasi = Object.values(akreditasi_sekolah).map((item) => ({
   value: item,
   label: item,
}));

/** Label kecamatan lengkap: kecamatan - kabupaten/kota - provinsi. */
export const labelKecamatan = (wilayah?: Pick<Wilayah, "nama" | "wilayah"> | null) =>
   joinNullable(wilayah?.nama, wilayah?.wilayah?.nama, wilayah?.wilayah?.wilayah?.nama);

/**
 * Pencarian kecamatan (minimal 3 huruf) melalui `${endpoint}/cari-kecamatan`.
 * Kecamatan terpilih ikut dimasukkan agar tetap tampil dan lolos validasi saat edit.
 */
export const useKecamatanOptions = (selected?: Pick<Wilayah, "id" | "nama" | "wilayah"> | null) => {
   const [cariKecamatan, setCariKecamatan] = useState("");
   const deferredCariKecamatan = useDeferredValue(cariKecamatan);

   const { results, isLoading } = useGetQuery<Wilayah>({
      endpoint: `${endpoint}/cari-kecamatan`,
      params: { query: deferredCariKecamatan },
      enabled: deferredCariKecamatan.trim().length >= 3,
      usePagination: false,
   });

   const options = useSelectOptions(
      [...(selected ? [selected] : []), ...results]
         .filter((item, index, list) => list.findIndex((other) => other.id === item.id) === index)
         .map((item) => ({ value: item.id, label: labelKecamatan(item) })),
      "value",
      "label",
   );

   return { optionsKecamatan: options, isLoadingKecamatan: isLoading, setCariKecamatan };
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

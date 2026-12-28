import { useGetQuery } from "@/hooks/use-get-query";
import type { AllPt } from "@/lib/types/all_pt";
import { kurikulumMbkmPtFormDefaults, transformKurikulumMbkmPt, type KurikulumMbkmPtFormValues } from "@/lib/types/kurikulum_mbkm_pt";
import type { Matakuliah } from "@/lib/types/matakuliah";
import type { MatakuliahKurikulum } from "@/lib/types/matakuliah_kurikulum";
import type { ProgramStudi } from "@/lib/types/program_studi";
import type { TahunKurikulum } from "@/lib/types/tahun_kurikulum";
import type { TingkatPend } from "@/lib/types/tingkat_pend";
import { joinNullable } from "@/lib/utils";
import { useDeferredValue, useMemo, useState, type Dispatch, type SetStateAction } from "react";

export const endpoint = "/data-pelengkap/rekomendasi-mata-kuliah/rekomendasi-mata-kuliah-pt";

export const defaultParams = {
   search: "",
   id_program_studi_asal: "",
   id_tahun_kurikulum_asal: "",
};

export type Params = typeof defaultParams;

export interface FilterParams {
   params: Params;
   search: string;
   handleSearch: () => void;
   setSearch: Dispatch<SetStateAction<string>>;
   setParams: Dispatch<SetStateAction<Params>>;
}

type AppDefaultValues = KurikulumMbkmPtFormValues;

export const defaultValues = {
   ...kurikulumMbkmPtFormDefaults,
} as AppDefaultValues;

export const transformPayload = (payload: AppDefaultValues) => {
   return {
      ...transformKurikulumMbkmPt({ ...payload }),
   };
};

type CreateDefaultValues = Omit<AppDefaultValues, "id_matakuliah_kurikulum"> & { id_matakuliah_kurikulum: string[] };

export const createDefaultValues: CreateDefaultValues = {
   ...defaultValues,
   id_matakuliah_kurikulum: [],
};

export const transformCreatePayload = ({ id_matakuliah_kurikulum, ...payload }: CreateDefaultValues) => {
   return {
      ...transformPayload({ ...payload, id_matakuliah_kurikulum: "" }),
      id_matakuliah_kurikulum: id_matakuliah_kurikulum,
   };
};

export const buildFormOptionsParams = (id_program_studi_asal: string, id_tahun_kurikulum_asal: string) => {
   const params: Record<string, string> = {};

   if (id_program_studi_asal) params.id_program_studi_asal = id_program_studi_asal;
   if (id_tahun_kurikulum_asal) params.id_tahun_kurikulum_asal = id_tahun_kurikulum_asal;

   return params;
};

export type PerguruanTinggiOption = Pick<AllPt, "id" | "kode" | "nama">;

const toPerguruanTinggiOption = (item: PerguruanTinggiOption) => ({
   value: item.id,
   label: joinNullable(item.kode, item.nama) || item.id,
});

/**
 * Opsi perguruan tinggi diambil lewat pencarian karena data all_pt berjumlah besar.
 * `selected` dipakai agar label PT yang sudah tersimpan tetap tampil di form edit.
 */
export const usePerguruanTinggiOptions = (selected?: PerguruanTinggiOption | null) => {
   const [search, setSearch] = useState<string>("");

   const deferredSearch = useDeferredValue(search);

   const { results, isLoading } = useGetQuery<PerguruanTinggiOption>({
      endpoint: `${endpoint}/cari-perguruan-tinggi`,
      params: deferredSearch ? { search: deferredSearch } : {},
      usePagination: false,
      enabled: Boolean(deferredSearch),
   });

   const options = useMemo(() => {
      const items = (results ?? []).map(toPerguruanTinggiOption);

      if (selected?.id && !items.some((item) => item.value === selected.id)) {
         items.push(toPerguruanTinggiOption(selected));
      }

      return items;
   }, [results, selected]);

   return { options, setSearch, isLoading };
};

export type MatakuliahKurikulumOption = NonNullable<ContentOptions["matakuliah_kurikulum"]>[number];

export interface ContentOptions {
   program_studi?: (Pick<ProgramStudi, "id" | "nama"> & { tingkat_pend: Pick<TingkatPend, "jenjang"> })[];
   tahun_kurikulum?: Pick<TahunKurikulum, "id" | "tahun" | "keterangan">[];
   matakuliah_kurikulum?: (Pick<MatakuliahKurikulum, "id" | "semester"> & {
      matakuliah: Pick<Matakuliah, "id" | "kode" | "nama" | "sks">;
   })[];
}

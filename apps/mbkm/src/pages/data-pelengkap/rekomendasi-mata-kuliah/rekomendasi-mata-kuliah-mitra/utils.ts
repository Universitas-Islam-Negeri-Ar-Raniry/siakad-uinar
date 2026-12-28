import type { Instansi } from "@/lib/types/instansi";
import { kurikulumMitraFormDefaults, transformKurikulumMitra, type KurikulumMitraFormValues } from "@/lib/types/kurikulum_mitra";
import type { Matakuliah } from "@/lib/types/matakuliah";
import type { MatakuliahKurikulum } from "@/lib/types/matakuliah_kurikulum";
import type { PosisiPekerjaan } from "@/lib/types/posisi_pekerjaan";
import type { PosisiPekerjaanMitra } from "@/lib/types/posisi_pekerjaan_mitra";
import type { ProgramStudi } from "@/lib/types/program_studi";
import type { TahunKurikulum } from "@/lib/types/tahun_kurikulum";
import type { TingkatPend } from "@/lib/types/tingkat_pend";
import type { Dispatch, SetStateAction } from "react";

export const endpoint = "/data-pelengkap/rekomendasi-mata-kuliah/rekomendasi-mata-kuliah-mitra";

export const defaultParams = {
   search: "",
   id_instansi: "",
   id_program_studi: "",
   id_tahun_kurikulum: "",
};

export type Params = typeof defaultParams;

export interface FilterParams {
   params: Params;
   search: string;
   handleSearch: () => void;
   setSearch: Dispatch<SetStateAction<string>>;
   setParams: Dispatch<SetStateAction<Params>>;
}

type AppDefaultValues = KurikulumMitraFormValues;

export const defaultValues = {
   ...kurikulumMitraFormDefaults,
} as AppDefaultValues;

export const transformPayload = (payload: AppDefaultValues) => {
   return {
      ...transformKurikulumMitra({ ...payload }),
      id_posisi_pekerjaan_mitra: payload.id_posisi_pekerjaan_mitra || null,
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

export type MatakuliahKurikulumOption = NonNullable<ContentOptions["matakuliah_kurikulum"]>[number];

export const buildFormOptionsParams = (id_instansi: string, id_program_studi: string, id_tahun_kurikulum: string) => {
   const params: Record<string, string> = {};

   if (id_instansi) params.id_instansi = id_instansi;
   if (id_program_studi) params.id_program_studi = id_program_studi;
   if (id_tahun_kurikulum) params.id_tahun_kurikulum = id_tahun_kurikulum;

   return params;
};

export interface ContentOptions {
   instansi?: Pick<Instansi, "id" | "nama">[];
   program_studi?: (Pick<ProgramStudi, "id" | "nama"> & { tingkat_pend: Pick<TingkatPend, "jenjang"> })[];
   tahun_kurikulum?: Pick<TahunKurikulum, "id" | "tahun" | "keterangan">[];
   posisi_pekerjaan_mitra?: (Pick<PosisiPekerjaanMitra, "id"> & { posisi_pekerjaan: Pick<PosisiPekerjaan, "nama"> })[];
   matakuliah_kurikulum?: (Pick<MatakuliahKurikulum, "id" | "semester"> & {
      matakuliah: Pick<Matakuliah, "id" | "kode" | "nama" | "sks">;
   })[];
}

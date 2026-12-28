import type { JenisIndustri } from "@/lib/types/jenis_industri";
import type { JenisMitra } from "@/lib/types/jenis_mitra";
import type { UkuranMitra } from "@/lib/types/ukuran_mitra";
import type { Wilayah } from "@/lib/types/wilayah";
import { instansiFormDefaults, transformInstansi, type InstansiFormValues } from "@/lib/types/instansi";
import { omitKeys } from "@/lib/utils";
import { Briefcase, Building2, UserCheck, type LucideIcon } from "lucide-react";
import type { Dispatch, SetStateAction } from "react";
import type { PosisiPekerjaan } from "@/lib/types/posisi_pekerjaan";
import type { Agama } from "@/lib/types/agama";
import {
   pembimbingInstansiFormDefaults,
   transformPembimbingInstansi,
   type PembimbingInstansiFormValues,
} from "@/lib/types/pembimbing_instansi";
import {
   posisiPekerjaanMitraFormDefaults,
   transformPosisiPekerjaanMitra,
   type PosisiPekerjaanMitraFormValues,
} from "@/lib/types/posisi_pekerjaan_mitra";

export const endpoint = "/data-pelengkap/mitra/daftar-mitra";

export const defaultParams = {
   search: "",
   id_jenis_mitra: "",
   id_jenis_industri: "",
   id_ukuran_mitra: "",
};

export type Params = typeof defaultParams;

export interface FilterParams {
   params: Params;
   search: string;
   handleSearch: () => void;
   setSearch: Dispatch<SetStateAction<string>>;
   setParams: Dispatch<SetStateAction<Params>>;
}

type AppDefaultValues = Omit<InstansiFormValues, "file_mou"> & {
   file_mou: File | null;
};

export const defaultValues = {
   ...instansiFormDefaults,
   file_mou: null,
} as AppDefaultValues;

const nullableFields = [
   "alamat",
   "telepon",
   "email",
   "website",
   "id_jenis_mitra",
   "id_jenis_industri",
   "id_ukuran_mitra",
   "id_wilayah",
] as const;

export const transformPayload = (payload: AppDefaultValues) => {
   const rest = omitKeys(payload, ["file_mou", "link_file_mou", "create_at", "update_at", "user_modified"]);

   const result: Record<string, unknown> = {
      ...transformInstansi({ ...rest }),
   };

   for (const key of nullableFields) {
      const value = result[key];
      result[key] = typeof value === "string" && value.trim() !== "" ? value : null;
   }

   return result;
};

export interface ContentOptions {
   jenis_mitra?: Pick<JenisMitra, "id" | "nama">[];
   jenis_industri?: Pick<JenisIndustri, "id" | "nama">[];
   ukuran_mitra?: Pick<UkuranMitra, "id" | "nama">[];
}

export type WilayahOption = Pick<Wilayah, "id" | "nama">;

export type DetailTabValue = "detail-mitra" | "posisi-pekerjaan" | "pembimbing";

export interface DetailTab {
   value: DetailTabValue;
   label: string;
   icon: LucideIcon;
}

export const detailTabs: readonly DetailTab[] = [
   { value: "detail-mitra", label: "Detail Mitra", icon: Building2 },
   { value: "posisi-pekerjaan", label: "Posisi Pekerjaan", icon: Briefcase },
   { value: "pembimbing", label: "Pembimbing", icon: UserCheck },
];

// posisi pekerjaan mitra
export const endpointPosisiPekerjaan = "/data-pelengkap/mitra/daftar-mitra/posisi-pekerjaan";

export const defaultValuesPosisiPekerjaan = {
   ...posisiPekerjaanMitraFormDefaults,
} as PosisiPekerjaanMitraFormValues;

export const transformPayloadPosisiPekerjaan = (payload: PosisiPekerjaanMitraFormValues, id_instansi: string) => {
   return {
      ...transformPosisiPekerjaanMitra({
         ...omitKeys(payload, ["create_at", "update_at", "user_modified"]),
         id_instansi,
      }),
   };
};

export interface ContentOptionsPosisiPekerjaan {
   posisi_pekerjaan?: Pick<PosisiPekerjaan, "id" | "nama">[];
}

// pembimbing instansi
export const endpointPembimbing = "/data-pelengkap/mitra/daftar-mitra/pembimbing";

export const defaultValuesPembimbing = {
   ...pembimbingInstansiFormDefaults,
} as PembimbingInstansiFormValues;

export const transformPayloadPembimbing = (payload: PembimbingInstansiFormValues, id_instansi: string) => {
   return {
      ...transformPembimbingInstansi({
         ...omitKeys(payload, ["create_at", "update_at", "user_modified"]),
         id_instansi,
      }),
   };
};

export interface ContentOptionsPembimbing {
   agama?: Pick<Agama, "id" | "nama">[];
}

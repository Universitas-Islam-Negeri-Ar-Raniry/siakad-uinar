import type { Matakuliah } from "./matakuliah";
import type { PrasyaratKurikulum } from "./prasyarat_kurikulum";
import { createFormTransformer } from "../createFormTransformer";

export interface PrasyaratMatakuliah {
   id: number;
   id_prasyarat_kurikulum: number;
   id_matakuliah: number;
   create_at?: Date;
   update_at?: Date;
   user_modified?: string;
   id_matakuliah_kurikulum: number;
   matakuliah: Matakuliah;
   prasyarat_kurikulum: PrasyaratKurikulum;
}

export type PrasyaratMatakuliahPayload = Omit<
   PrasyaratMatakuliah,
   "id" | "matakuliah" | "prasyarat_kurikulum"
>;

const prasyaratMatakuliahFormatDateValue = (value: unknown) => {
   if (!value) {
      return "";
   }

   if (value instanceof Date) {
      return value.toISOString().slice(0, 10);
   }

   return String(value).slice(0, 10);
};

export interface PrasyaratMatakuliahFormValues {
   id_prasyarat_kurikulum: string;
   id_matakuliah: string;
   create_at: string;
   update_at: string;
   user_modified: string;
   id_matakuliah_kurikulum: string;
}

export const prasyaratMatakuliahFormDefaults: PrasyaratMatakuliahFormValues = {
   id_prasyarat_kurikulum: "",
   id_matakuliah: "",
   create_at: "",
   update_at: "",
   user_modified: "",
   id_matakuliah_kurikulum: "",
};

export const mapPrasyaratMatakuliahToFormValues = (value: Partial<PrasyaratMatakuliahPayload> | null | undefined): PrasyaratMatakuliahFormValues => ({
   id_prasyarat_kurikulum: String(value?.id_prasyarat_kurikulum ?? ""),
   id_matakuliah: String(value?.id_matakuliah ?? ""),
   create_at: prasyaratMatakuliahFormatDateValue(value?.create_at),
   update_at: prasyaratMatakuliahFormatDateValue(value?.update_at),
   user_modified: String(value?.user_modified ?? ""),
   id_matakuliah_kurikulum: String(value?.id_matakuliah_kurikulum ?? ""),
});

export const transformPrasyaratMatakuliah = createFormTransformer<PrasyaratMatakuliahPayload>({numeric: [
      "id_prasyarat_kurikulum",
      "id_matakuliah",
      "id_matakuliah_kurikulum"
   ],

   date: [
      "create_at",
      "update_at"
   ]});

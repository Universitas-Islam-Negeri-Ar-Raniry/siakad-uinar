import type { MatakuliahKurikulum } from "./matakuliah_kurikulum";
import type { PrasyaratMatakuliah } from "./prasyarat_matakuliah";
import { createFormTransformer } from "../createFormTransformer";

export interface PrasyaratKurikulum {
   id: number;
   id_matakuliah_kurikulum?: number;
   create_at?: Date;
   matakuliah_kurikulum?: MatakuliahKurikulum;
   prasyarat_matakuliah: PrasyaratMatakuliah[];
}

export type PrasyaratKurikulumPayload = Omit<
   PrasyaratKurikulum,
   "id" | "matakuliah_kurikulum" | "prasyarat_matakuliah"
>;

const prasyaratKurikulumFormatDateValue = (value: unknown) => {
   if (!value) {
      return "";
   }

   if (value instanceof Date) {
      return value.toISOString().slice(0, 10);
   }

   return String(value).slice(0, 10);
};

export interface PrasyaratKurikulumFormValues {
   id_matakuliah_kurikulum: string;
   create_at: string;
}

export const prasyaratKurikulumFormDefaults: PrasyaratKurikulumFormValues = {
   id_matakuliah_kurikulum: "",
   create_at: "",
};

export const mapPrasyaratKurikulumToFormValues = (value: Partial<PrasyaratKurikulumPayload> | null | undefined): PrasyaratKurikulumFormValues => ({
   id_matakuliah_kurikulum: String(value?.id_matakuliah_kurikulum ?? ""),
   create_at: prasyaratKurikulumFormatDateValue(value?.create_at),
});

export const transformPrasyaratKurikulum = createFormTransformer<PrasyaratKurikulumPayload>({numeric: [
      "id_matakuliah_kurikulum"
   ],

   date: [
      "create_at"
   ]});

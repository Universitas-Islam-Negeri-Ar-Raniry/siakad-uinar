import type { Matakuliah } from "./matakuliah";
import { createFormTransformer } from "../createFormTransformer";

export interface MatakuliahCpmk {
   id: number;
   id_matakuliah: number;
   kode: string;
   deskripsi: string;
   deskripsi_en?: string;
   create_at?: Date;
   update_at?: Date;
   user_modified?: string;
   matakuliah: Matakuliah;
}

export type MatakuliahCpmkPayload = Omit<MatakuliahCpmk, "id" | "matakuliah">;

const matakuliahCpmkFormatDateValue = (value: unknown) => {
   if (!value) {
      return "";
   }

   if (value instanceof Date) {
      return value.toISOString().slice(0, 10);
   }

   return String(value).slice(0, 10);
};

export interface MatakuliahCpmkFormValues {
   id_matakuliah: string;
   kode: string;
   deskripsi: string;
   deskripsi_en: string;
   create_at: string;
   update_at: string;
   user_modified: string;
}

export const matakuliahCpmkFormDefaults: MatakuliahCpmkFormValues = {
   id_matakuliah: "",
   kode: "",
   deskripsi: "",
   deskripsi_en: "",
   create_at: "",
   update_at: "",
   user_modified: "",
};

export const mapMatakuliahCpmkToFormValues = (
   value: Partial<MatakuliahCpmkPayload> | null | undefined,
): MatakuliahCpmkFormValues => ({
   id_matakuliah: String(value?.id_matakuliah ?? ""),
   kode: String(value?.kode ?? ""),
   deskripsi: String(value?.deskripsi ?? ""),
   deskripsi_en: String(value?.deskripsi_en ?? ""),
   create_at: matakuliahCpmkFormatDateValue(value?.create_at),
   update_at: matakuliahCpmkFormatDateValue(value?.update_at),
   user_modified: String(value?.user_modified ?? ""),
});

export const transformMatakuliahCpmk =
   createFormTransformer<MatakuliahCpmkPayload>({
      numeric: ["id_matakuliah"],

      date: ["create_at", "update_at"],
   });

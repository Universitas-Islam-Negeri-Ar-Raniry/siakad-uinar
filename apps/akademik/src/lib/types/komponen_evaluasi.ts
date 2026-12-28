import type { MetodeEvaluasi } from "./metode_evaluasi";
import type { SyaratLulusEvaluasi } from "./syarat_lulus_evaluasi";
import type { TemplateEvaluasi } from "./template_evaluasi";
import type { UnsurNilai } from "./unsur_nilai";
import { createFormTransformer } from "../createFormTransformer";

export interface KomponenEvaluasi {
   id: number;
   id_template_evaluasi: number;
   id_unsur_nilai: number;
   id_metode_evaluasi: number;
   bobot: number;
   id_syarat_lulus_evaluasi: string;
   nilai_min?: number;
   create_at?: Date;
   update_at?: Date;
   user_modified?: string;
   metode_evaluasi: MetodeEvaluasi;
   syarat_lulus_evaluasi: SyaratLulusEvaluasi;
   template_evaluasi: TemplateEvaluasi;
   unsur_nilai: UnsurNilai;
}

export type KomponenEvaluasiPayload = Omit<
   KomponenEvaluasi,
   | "id"
   | "metode_evaluasi"
   | "syarat_lulus_evaluasi"
   | "template_evaluasi"
   | "unsur_nilai"
>;

const komponenEvaluasiFormatDateValue = (value: unknown) => {
   if (!value) {
      return "";
   }

   if (value instanceof Date) {
      return value.toISOString().slice(0, 10);
   }

   return String(value).slice(0, 10);
};

export interface KomponenEvaluasiFormValues {
   id_template_evaluasi: string;
   id_unsur_nilai: string;
   id_metode_evaluasi: string;
   bobot: string;
   id_syarat_lulus_evaluasi: string;
   nilai_min: string;
   create_at: string;
   update_at: string;
   user_modified: string;
}

export const komponenEvaluasiFormDefaults: KomponenEvaluasiFormValues = {
   id_template_evaluasi: "",
   id_unsur_nilai: "",
   id_metode_evaluasi: "",
   bobot: "",
   id_syarat_lulus_evaluasi: "",
   nilai_min: "",
   create_at: "",
   update_at: "",
   user_modified: "",
};

export const mapKomponenEvaluasiToFormValues = (
   value: Partial<KomponenEvaluasiPayload> | null | undefined,
): KomponenEvaluasiFormValues => ({
   id_template_evaluasi: String(value?.id_template_evaluasi ?? ""),
   id_unsur_nilai: String(value?.id_unsur_nilai ?? ""),
   id_metode_evaluasi: String(value?.id_metode_evaluasi ?? ""),
   bobot: String(value?.bobot ?? ""),
   id_syarat_lulus_evaluasi: String(value?.id_syarat_lulus_evaluasi ?? ""),
   nilai_min: String(value?.nilai_min ?? ""),
   create_at: komponenEvaluasiFormatDateValue(value?.create_at),
   update_at: komponenEvaluasiFormatDateValue(value?.update_at),
   user_modified: String(value?.user_modified ?? ""),
});

export const transformKomponenEvaluasi =
   createFormTransformer<KomponenEvaluasiPayload>({
      numeric: [
         "id_template_evaluasi",
         "id_unsur_nilai",
         "id_metode_evaluasi",
         "bobot",
         "nilai_min",
      ],

      date: ["create_at", "update_at"],
   });

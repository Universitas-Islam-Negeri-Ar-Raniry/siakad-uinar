import type { MappingCpmkEvaluasi } from "./mapping_cpmk_evaluasi";
import type { RencanaEvaluasi } from "./rencana_evaluasi";
import type { SyaratLulusEvaluasi } from "./syarat_lulus_evaluasi";
import type { UnsurNilai } from "./unsur_nilai";
import { createFormTransformer } from "../createFormTransformer";

export interface KomponenEvaluasiMatkul {
   id: number;
   id_rencana_evaluasi: number;
   id_unsur_nilai: number;
   id_syarat_lulus_evaluasi: string;
   bobot?: number;
   min_nilai?: number;
   create_at?: Date;
   update_at?: Date;
   user_modified?: string;
   rencana_evaluasi: RencanaEvaluasi;
   syarat_lulus_evaluasi: SyaratLulusEvaluasi;
   unsur_nilai: UnsurNilai;
   mapping_cpmk_evaluasi: MappingCpmkEvaluasi[];
}

export type KomponenEvaluasiMatkulPayload = Omit<
   KomponenEvaluasiMatkul,
   | "id"
   | "rencana_evaluasi"
   | "syarat_lulus_evaluasi"
   | "unsur_nilai"
   | "mapping_cpmk_evaluasi"
>;

const komponenEvaluasiMatkulFormatDateValue = (value: unknown) => {
   if (!value) {
      return "";
   }

   if (value instanceof Date) {
      return value.toISOString().slice(0, 10);
   }

   return String(value).slice(0, 10);
};

export interface KomponenEvaluasiMatkulFormValues {
   id_rencana_evaluasi: string;
   id_unsur_nilai: string;
   id_syarat_lulus_evaluasi: string;
   bobot: string;
   min_nilai: string;
   create_at: string;
   update_at: string;
   user_modified: string;
}

export const komponenEvaluasiMatkulFormDefaults: KomponenEvaluasiMatkulFormValues =
   {
      id_rencana_evaluasi: "",
      id_unsur_nilai: "",
      id_syarat_lulus_evaluasi: "",
      bobot: "",
      min_nilai: "",
      create_at: "",
      update_at: "",
      user_modified: "",
   };

export const mapKomponenEvaluasiMatkulToFormValues = (
   value: Partial<KomponenEvaluasiMatkulPayload> | null | undefined,
): KomponenEvaluasiMatkulFormValues => ({
   id_rencana_evaluasi: String(value?.id_rencana_evaluasi ?? ""),
   id_unsur_nilai: String(value?.id_unsur_nilai ?? ""),
   id_syarat_lulus_evaluasi: String(value?.id_syarat_lulus_evaluasi ?? ""),
   bobot: String(value?.bobot ?? ""),
   min_nilai: String(value?.min_nilai ?? ""),
   create_at: komponenEvaluasiMatkulFormatDateValue(value?.create_at),
   update_at: komponenEvaluasiMatkulFormatDateValue(value?.update_at),
   user_modified: String(value?.user_modified ?? ""),
});

export const transformKomponenEvaluasiMatkul =
   createFormTransformer<KomponenEvaluasiMatkulPayload>({
      numeric: ["id_rencana_evaluasi", "id_unsur_nilai", "bobot", "min_nilai"],

      date: ["create_at", "update_at"],
   });

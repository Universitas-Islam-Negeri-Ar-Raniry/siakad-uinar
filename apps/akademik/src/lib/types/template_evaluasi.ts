import type { JenisMatakuliah } from "./jenis_matakuliah";
import type { KomponenEvaluasi } from "./komponen_evaluasi";
import type { ProgramStudi } from "./program_studi";
import type { TahunKurikulum } from "./tahun_kurikulum";
import { createFormTransformer } from "../createFormTransformer";

export interface TemplateEvaluasi {
   id: number;
   id_tahun_kurikulum: number;
   id_program_studi: number;
   id_jenis_matakuliah: string;
   create_at?: Date;
   update_at?: Date;
   user_modified?: string;
   komponen_evaluasi: KomponenEvaluasi[];
   jenis_matakuliah: JenisMatakuliah;
   program_studi: ProgramStudi;
   tahun_kurikulum: TahunKurikulum;
}

export type TemplateEvaluasiPayload = Omit<
   TemplateEvaluasi,
   | "id"
   | "komponen_evaluasi"
   | "jenis_matakuliah"
   | "program_studi"
   | "tahun_kurikulum"
>;

const templateEvaluasiFormatDateValue = (value: unknown) => {
   if (!value) {
      return "";
   }

   if (value instanceof Date) {
      return value.toISOString().slice(0, 10);
   }

   return String(value).slice(0, 10);
};

export interface TemplateEvaluasiFormValues {
   id_tahun_kurikulum: string;
   id_program_studi: string;
   id_jenis_matakuliah: string;
   create_at: string;
   update_at: string;
   user_modified: string;
}

export const templateEvaluasiFormDefaults: TemplateEvaluasiFormValues = {
   id_tahun_kurikulum: "",
   id_program_studi: "",
   id_jenis_matakuliah: "",
   create_at: "",
   update_at: "",
   user_modified: "",
};

export const mapTemplateEvaluasiToFormValues = (
   value: Partial<TemplateEvaluasiPayload> | null | undefined,
): TemplateEvaluasiFormValues => ({
   id_tahun_kurikulum: String(value?.id_tahun_kurikulum ?? ""),
   id_program_studi: String(value?.id_program_studi ?? ""),
   id_jenis_matakuliah: String(value?.id_jenis_matakuliah ?? ""),
   create_at: templateEvaluasiFormatDateValue(value?.create_at),
   update_at: templateEvaluasiFormatDateValue(value?.update_at),
   user_modified: String(value?.user_modified ?? ""),
});

export const transformTemplateEvaluasi =
   createFormTransformer<TemplateEvaluasiPayload>({
      numeric: ["id_tahun_kurikulum", "id_program_studi"],

      date: ["create_at", "update_at"],
   });

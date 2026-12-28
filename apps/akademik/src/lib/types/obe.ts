import type { JenisKurikulum } from "./jenis_kurikulum";
import type { ProgramStudi } from "./program_studi";
import type { TahunKurikulum } from "./tahun_kurikulum";
import { createFormTransformer } from "../createFormTransformer";

export interface Obe {
   id: number;
   id_tahun_kurikulum: number;
   id_program_studi: number;
   jenis?: JenisKurikulum;
   target_cpl?: number;
   target_cpmk?: number;
   create_at?: Date;
   update_at?: Date;
   user_modified?: string;
   program_studi: ProgramStudi;
   tahun_kurikulum: TahunKurikulum;
}

export type ObePayload = Omit<Obe, "id" | "program_studi" | "tahun_kurikulum">;

const obeFormatDateValue = (value: unknown) => {
   if (!value) {
      return "";
   }

   if (value instanceof Date) {
      return value.toISOString().slice(0, 10);
   }

   return String(value).slice(0, 10);
};

export interface ObeFormValues {
   id_tahun_kurikulum: string;
   id_program_studi: string;
   jenis: string;
   target_cpl: string;
   target_cpmk: string;
   create_at: string;
   update_at: string;
   user_modified: string;
}

export const obeFormDefaults: ObeFormValues = {
   id_tahun_kurikulum: "",
   id_program_studi: "",
   jenis: "",
   target_cpl: "",
   target_cpmk: "",
   create_at: "",
   update_at: "",
   user_modified: "",
};

export const mapObeToFormValues = (
   value: Partial<ObePayload> | null | undefined,
): ObeFormValues => ({
   id_tahun_kurikulum: String(value?.id_tahun_kurikulum ?? ""),
   id_program_studi: String(value?.id_program_studi ?? ""),
   jenis: String(value?.jenis ?? ""),
   target_cpl: String(value?.target_cpl ?? ""),
   target_cpmk: String(value?.target_cpmk ?? ""),
   create_at: obeFormatDateValue(value?.create_at),
   update_at: obeFormatDateValue(value?.update_at),
   user_modified: String(value?.user_modified ?? ""),
});

export const transformObe = createFormTransformer<ObePayload>({
   numeric: [
      "id_tahun_kurikulum",
      "id_program_studi",
      "target_cpl",
      "target_cpmk",
   ],

   date: ["create_at", "update_at"],

   nullableEnum: ["jenis"],
});

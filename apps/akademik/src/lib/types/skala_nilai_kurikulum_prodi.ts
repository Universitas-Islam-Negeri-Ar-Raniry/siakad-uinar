import type { MappingSkalaNilaiKurikulumProdi } from "./mapping_skala_nilai_kurikulum_prodi";
import type { ProgramStudi } from "./program_studi";
import type { TahunKurikulum } from "./tahun_kurikulum";
import { createFormTransformer } from "../createFormTransformer";

export interface SkalaNilaiKurikulumProdi {
   id: number;
   id_program_studi: number;
   id_tahun_kurikulum: number;
   create_at?: Date;
   update_at?: Date;
   user_modified?: string;
   mapping_skala_nilai_kurikulum_prodi: MappingSkalaNilaiKurikulumProdi[];
   program_studi: ProgramStudi;
   tahun_kurikulum: TahunKurikulum;
}

export type SkalaNilaiKurikulumProdiPayload = Omit<
   SkalaNilaiKurikulumProdi,
   | "id"
   | "mapping_skala_nilai_kurikulum_prodi"
   | "program_studi"
   | "tahun_kurikulum"
>;

const skalaNilaiKurikulumProdiFormatDateValue = (value: unknown) => {
   if (!value) {
      return "";
   }

   if (value instanceof Date) {
      return value.toISOString().slice(0, 10);
   }

   return String(value).slice(0, 10);
};

export interface SkalaNilaiKurikulumProdiFormValues {
   id_program_studi: string;
   id_tahun_kurikulum: string;
   create_at: string;
   update_at: string;
   user_modified: string;
}

export const skalaNilaiKurikulumProdiFormDefaults: SkalaNilaiKurikulumProdiFormValues =
   {
      id_program_studi: "",
      id_tahun_kurikulum: "",
      create_at: "",
      update_at: "",
      user_modified: "",
   };

export const mapSkalaNilaiKurikulumProdiToFormValues = (
   value: Partial<SkalaNilaiKurikulumProdiPayload> | null | undefined,
): SkalaNilaiKurikulumProdiFormValues => ({
   id_program_studi: String(value?.id_program_studi ?? ""),
   id_tahun_kurikulum: String(value?.id_tahun_kurikulum ?? ""),
   create_at: skalaNilaiKurikulumProdiFormatDateValue(value?.create_at),
   update_at: skalaNilaiKurikulumProdiFormatDateValue(value?.update_at),
   user_modified: String(value?.user_modified ?? ""),
});

export const transformSkalaNilaiKurikulumProdi =
   createFormTransformer<SkalaNilaiKurikulumProdiPayload>({
      numeric: ["id_program_studi", "id_tahun_kurikulum"],

      date: ["create_at", "update_at"],
   });

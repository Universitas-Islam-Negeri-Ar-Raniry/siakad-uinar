import type { IyaTidak } from "./iya_tidak";
import type { SkalaNilai } from "./skala_nilai";
import type { SkalaNilaiKurikulumProdi } from "./skala_nilai_kurikulum_prodi";
import { createFormTransformer } from "../createFormTransformer";

export interface MappingSkalaNilaiKurikulumProdi {
   id: number;
   id_skala_nilai_kurikulum_prodi: number;
   id_skala_nilai: number;
   bobot: number;
   nilai_bawah: number;
   nilai_atas: number;
   keterangan?: string;
   is_default: IyaTidak;
   create_at?: Date;
   update_at?: Date;
   user_modified?: string;
   skala_nilai: SkalaNilai;
   skala_nilai_kurikulum_prodi: SkalaNilaiKurikulumProdi;
}

export type MappingSkalaNilaiKurikulumProdiPayload = Omit<
   MappingSkalaNilaiKurikulumProdi,
   "id" | "skala_nilai" | "skala_nilai_kurikulum_prodi"
>;

const mappingSkalaNilaiKurikulumProdiFormatDateValue = (value: unknown) => {
   if (!value) {
      return "";
   }

   if (value instanceof Date) {
      return value.toISOString().slice(0, 10);
   }

   return String(value).slice(0, 10);
};

export interface MappingSkalaNilaiKurikulumProdiFormValues {
   id_skala_nilai_kurikulum_prodi: string;
   id_skala_nilai: string;
   bobot: string;
   nilai_bawah: string;
   nilai_atas: string;
   keterangan: string;
   is_default: string;
   create_at: string;
   update_at: string;
   user_modified: string;
}

export const mappingSkalaNilaiKurikulumProdiFormDefaults: MappingSkalaNilaiKurikulumProdiFormValues =
   {
      id_skala_nilai_kurikulum_prodi: "",
      id_skala_nilai: "",
      bobot: "",
      nilai_bawah: "",
      nilai_atas: "",
      keterangan: "",
      is_default: "",
      create_at: "",
      update_at: "",
      user_modified: "",
   };

export const mapMappingSkalaNilaiKurikulumProdiToFormValues = (
   value: Partial<MappingSkalaNilaiKurikulumProdiPayload> | null | undefined,
): MappingSkalaNilaiKurikulumProdiFormValues => ({
   id_skala_nilai_kurikulum_prodi: String(
      value?.id_skala_nilai_kurikulum_prodi ?? "",
   ),
   id_skala_nilai: String(value?.id_skala_nilai ?? ""),
   bobot: String(value?.bobot ?? ""),
   nilai_bawah: String(value?.nilai_bawah ?? ""),
   nilai_atas: String(value?.nilai_atas ?? ""),
   keterangan: String(value?.keterangan ?? ""),
   is_default: String(value?.is_default ?? ""),
   create_at: mappingSkalaNilaiKurikulumProdiFormatDateValue(value?.create_at),
   update_at: mappingSkalaNilaiKurikulumProdiFormatDateValue(value?.update_at),
   user_modified: String(value?.user_modified ?? ""),
});

export const transformMappingSkalaNilaiKurikulumProdi =
   createFormTransformer<MappingSkalaNilaiKurikulumProdiPayload>({
      numeric: [
         "id_skala_nilai_kurikulum_prodi",
         "id_skala_nilai",
         "bobot",
         "nilai_bawah",
         "nilai_atas",
      ],

      date: ["create_at", "update_at"],
   });

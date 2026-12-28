import {
   konfigurasiSemesterPendekFormDefaults,
   transformKonfigurasiSemesterPendek,
   type KonfigurasiSemesterPendekFormValues,
} from "@/lib/types/konfigurasi_semester_pendek";
import type { SistemKuliah } from "@/lib/types/sistem_kuliah";

export const endpoint = "/perkuliahan/semester-pendek/konfigurasi";

type AppDefaultValues = KonfigurasiSemesterPendekFormValues & {
   konfigurasi: Array<{
      id: string;
      nama: string;
      checked: boolean;
      program_studi: {
         id: string;
         nama: string;
         tingkat_pend: {
            jenjang: string;
         };
         checked: boolean;
         konfigurasi_semester_pendek?: {
            id_program_studi: string;
            buka_sp?: string;
            tarif?: number;
            sistem_kuliah?: {
               nama: string;
            };
         }[];
      }[];
   }>;
};

export const defaultValues = {
   ...konfigurasiSemesterPendekFormDefaults,
   konfigurasi: [],
} as AppDefaultValues;

export const transformPayload = (payload: AppDefaultValues) => {
   return {
      ...transformKonfigurasiSemesterPendek({ ...payload }),
      konfigurasi: payload.konfigurasi,
   };
};

export interface ContentOptions {
   sistem_kuliah?: SistemKuliah[];
}

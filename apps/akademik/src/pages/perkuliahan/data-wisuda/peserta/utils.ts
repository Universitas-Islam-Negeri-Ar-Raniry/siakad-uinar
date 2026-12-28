import type { PeriodeWisuda } from "@/lib/types/periode_wisuda";
import { pesertaWisudaFormDefaults, transformPesertaWisuda, type PesertaWisudaFormValues } from "@/lib/types/peserta_wisuda";

export const endpoint = "/perkuliahan/data-wisuda/peserta";

type AppDefaultValues = PesertaWisudaFormValues & {
   angkatan: string;
   program_studi: string;
   periode_yudisium: string;
};

export const defaultValues = {
   ...pesertaWisudaFormDefaults,
   angkatan: "",
   program_studi: "",
   periode_yudisium: "",
} as AppDefaultValues;

export const transformPayload = (payload: AppDefaultValues) => {
   return {
      ...transformPesertaWisuda({ ...payload }),
   };
};

export interface ContentOptions {
   periode_wisuda?: PeriodeWisuda[];
}

export interface SelectedMahasiswaOptions {
   value: string;
   label: string;
   riwayat_pendidikan: {
      angkatan: string;
      program_studi: {
         nama: string;
         tingkat_pend: { jenjang: string };
      };
   };
   periode_yudisium: {
      nama: string;
      periode: {
         nama: string;
      };
   };
   ipk: string;
   id: string;
}

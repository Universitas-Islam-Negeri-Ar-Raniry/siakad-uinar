import type { Instansi } from "@/lib/types/instansi";
import type { PosisiPekerjaan } from "@/lib/types/posisi_pekerjaan";
import {
   posisiPekerjaanMitraFormDefaults,
   transformPosisiPekerjaanMitra,
   type PosisiPekerjaanMitraFormValues,
} from "@/lib/types/posisi_pekerjaan_mitra";

export const endpoint = "/data-pelengkap/mitra/posisi-pekerjaan-mitra";

type AppDefaultValues = PosisiPekerjaanMitraFormValues;

export const defaultValues = {
   ...posisiPekerjaanMitraFormDefaults,
} as AppDefaultValues;

export const transformPayload = (payload: AppDefaultValues) => {
   return {
      ...transformPosisiPekerjaanMitra({ ...payload }),
   };
};

export interface ContentOptions {
   instansi?: Pick<Instansi, "id" | "nama">[];
   posisi_pekerjaan?: Pick<PosisiPekerjaan, "id" | "nama">[];
}

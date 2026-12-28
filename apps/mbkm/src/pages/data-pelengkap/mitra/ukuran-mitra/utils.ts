import { ukuranMitraFormDefaults, transformUkuranMitra, type UkuranMitraFormValues } from "@/lib/types/ukuran_mitra";

export const endpoint = "/data-pelengkap/mitra/ukuran-mitra";

type AppDefaultValues = UkuranMitraFormValues;

export const defaultValues = {
   ...ukuranMitraFormDefaults,
} as AppDefaultValues;

export const transformPayload = (payload: AppDefaultValues) => {
   return {
      ...transformUkuranMitra({ ...payload }),
   };
};

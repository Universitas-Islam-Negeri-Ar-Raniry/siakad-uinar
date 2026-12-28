import { jenisMitraFormDefaults, transformJenisMitra, type JenisMitraFormValues } from "@/lib/types/jenis_mitra";

export const endpoint = "/data-pelengkap/mitra/jenis-mitra";

type AppDefaultValues = JenisMitraFormValues;

export const defaultValues = {
   ...jenisMitraFormDefaults,
} as AppDefaultValues;

export const transformPayload = (payload: AppDefaultValues) => {
   return {
      ...transformJenisMitra({ ...payload }),
   };
};

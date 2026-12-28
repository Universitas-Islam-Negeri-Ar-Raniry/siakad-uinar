import { gelombangFormDefaults, transformGelombang, type GelombangFormValues } from "@/lib/types/gelombang";

export const endpoint = "/referensi/pendaftar/gelombang";

type AppDefaultValues = GelombangFormValues;

export const defaultValues = {
   ...gelombangFormDefaults,
} as AppDefaultValues;

export const transformPayload = (payload: AppDefaultValues) => {
   return {
      ...transformGelombang({ ...payload }),
   };
};

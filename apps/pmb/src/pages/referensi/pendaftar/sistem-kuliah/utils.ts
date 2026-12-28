import { sistemKuliahFormDefaults, transformSistemKuliah, type SistemKuliahFormValues } from "@/lib/types/sistem_kuliah";

export const endpoint = "/referensi/pendaftar/sistem-kuliah";

type AppDefaultValues = SistemKuliahFormValues;

export const defaultValues = {
   ...sistemKuliahFormDefaults,
} as AppDefaultValues;

export const transformPayload = (payload: AppDefaultValues) => {
   return {
      ...transformSistemKuliah({ ...payload }),
   };
};

import { periodeFormDefaults, type PeriodeFormValues } from "@/lib/types/periode";

export const endpoint = "/settings/periode-akademik";

export type FormValues = Partial<PeriodeFormValues>;

export const initDefaultValues = {
   ...periodeFormDefaults,
};

import { syaratYudisiumFormDefaults, type SyaratYudisiumFormValues } from "@/lib/types/syarat_yudisium";

export const endpoint = "/perkuliahan/data-yudisium/syarat-yudisium";

type AppFormValues = SyaratYudisiumFormValues;

export const appFormValues = {
   ...syaratYudisiumFormDefaults,
} as AppFormValues;

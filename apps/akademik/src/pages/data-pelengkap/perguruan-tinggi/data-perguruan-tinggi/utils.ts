import type { Akreditasi } from "@/lib/types/akreditasi";
import type { JenisPerguruanTinggi } from "@/lib/types/jenis_perguruan_tinggi";
import type { LembagaNaungan } from "@/lib/types/lembaga_naungan";
import { perguruanTinggiFormDefaults, transformPerguruanTinggi, type PerguruanTinggiFormValues } from "@/lib/types/perguruan_tinggi";
import type { Periode } from "@/lib/types/periode";

export const endpoint = "/data-pelengkap/perguruan-tinggi/data-perguruan-tinggi";

type AppDefaultValues = PerguruanTinggiFormValues;

export const defaultValues = {
   ...perguruanTinggiFormDefaults,
} as AppDefaultValues;

export const transformPayload = (payload: AppDefaultValues) => {
   return {
      ...transformPerguruanTinggi({ ...payload }),
   };
};

export interface ContentOptions {
   akreditasi?: Akreditasi[];
   jenis_perguruan_tinggi?: JenisPerguruanTinggi[];
   lembaga_naungan?: LembagaNaungan[];
   periode?: Periode[];
}

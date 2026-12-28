import type { Periode } from "@/lib/types/periode";
import { periodeWisudaFormDefaults, transformPeriodeWisuda, type PeriodeWisudaFormValues } from "@/lib/types/periode_wisuda";

export const endpoint = "/perkuliahan/data-wisuda/periode";

type AppFormValues = PeriodeWisudaFormValues;

export const defaultValues = {
   ...periodeWisudaFormDefaults,
} as AppFormValues;

export const transformPayload = (payload: AppFormValues) => {
   return transformPeriodeWisuda({ ...payload });
};

export interface ContentOptions {
   periode?: Periode[];
}

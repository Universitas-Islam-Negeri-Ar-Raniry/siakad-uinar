import {
   aturanSemesterPendekFormDefaults,
   transformAturanSemesterPendek,
   type AturanSemesterPendekFormValues,
} from "@/lib/types/aturan_semester_pendek";
import { periodeFormDefaults, transformPeriode, type Periode, type PeriodeFormValues } from "@/lib/types/periode";

export const endpoint = "/perkuliahan/semester-pendek/periode";

export interface ContentOptions {
   periode?: Periode[];
}

type AppDefaultValues = AturanSemesterPendekFormValues & {
   tahun_ajaran: string;
   periode: PeriodeFormValues;
};

export const defaultValues = {
   ...aturanSemesterPendekFormDefaults,
   tahun_ajaran: "",
   periode: periodeFormDefaults,
} as AppDefaultValues;

export const transformPayload = (payload: AppDefaultValues) => {
   const { periode, ...aturanPayload } = payload;

   return {
      ...transformAturanSemesterPendek(aturanPayload),
      periode: transformPeriode({ ...periode }),
   };
};

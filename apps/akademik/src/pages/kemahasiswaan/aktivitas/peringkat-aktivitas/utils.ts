import {
   peringkatAktivitasFormDefaults,
   transformPeringkatAktivitas,
   type PeringkatAktivitasFormValues,
} from "@/lib/types/peringkat_aktivitas";

export const endpoint = "/kemahasiswaan/aktivitas/peringkat-aktivitas";

type AppDefaultValues = PeringkatAktivitasFormValues;

export const defaultValues = {
   ...peringkatAktivitasFormDefaults,
} as AppDefaultValues;

export const transformPayload = (payload: AppDefaultValues) => {
   return {
      ...transformPeringkatAktivitas({ ...payload }),
   };
};

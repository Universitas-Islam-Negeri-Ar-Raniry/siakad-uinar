import {
   jenisDokumenPendukungFormDefaults,
   transformJenisDokumenPendukung,
   type JenisDokumenPendukungFormValues,
} from "@/lib/types/jenis_dokumen_pendukung";

export const endpoint = "/kemahasiswaan/aktivitas/jenis-dokumen-pendukung";

type AppDefaultValues = JenisDokumenPendukungFormValues;

export const defaultValues = {
   ...jenisDokumenPendukungFormDefaults,
} as AppDefaultValues;

export const transformPayload = (payload: AppDefaultValues) => {
   return {
      ...transformJenisDokumenPendukung({ ...payload }),
   };
};

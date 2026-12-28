import {
   jenisDokumenRplFormDefaults,
   transformJenisDokumenRpl,
   type JenisDokumenRplFormValues,
} from "@/lib/types/jenis_dokumen_rpl";

export const endpoint = "/referensi/jenis-dokumen-rpl";

type AppDefaultValues = JenisDokumenRplFormValues;

export const defaultValues = {
   ...jenisDokumenRplFormDefaults,
} as AppDefaultValues;

export const transformPayload = (payload: AppDefaultValues) => {
   return {
      ...transformJenisDokumenRpl({ ...payload }),
   };
};

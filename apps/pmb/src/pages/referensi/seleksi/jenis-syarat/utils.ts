import {
   jenisSyaratSeleksiFormDefaults,
   transformJenisSyaratSeleksi,
   type JenisSyaratSeleksiFormValues,
} from "@/lib/types/jenis_syarat_seleksi";

export const endpoint = "/referensi/seleksi/jenis-syarat";

type AppDefaultValues = JenisSyaratSeleksiFormValues;

export const defaultValues = {
   ...jenisSyaratSeleksiFormDefaults,
} as AppDefaultValues;

export const transformPayload = (payload: AppDefaultValues) => {
   return {
      ...transformJenisSyaratSeleksi({ ...payload }),
   };
};

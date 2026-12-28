import { jenisPendaftaranFormDefaults, type JenisPendaftaranFormValues } from "@/lib/types/jenis_pendaftaran";

export const endpoint = "/referensi/pendaftar/jenis-pendaftaran";

type AppDefaultValues = JenisPendaftaranFormValues;

export const defaultValues = {
   ...jenisPendaftaranFormDefaults,
} as AppDefaultValues;

export const transformPayload = (payload: AppDefaultValues) => {
   return {
      nama: payload.nama,
   };
};

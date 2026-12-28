import { mataPelajaranSeleksiFormDefaults, type MataPelajaranSeleksiFormValues } from "@/lib/types/mata_pelajaran_seleksi";

export const endpoint = "/referensi/seleksi/mata-pelajaran";

type AppDefaultValues = MataPelajaranSeleksiFormValues;

export const defaultValues = {
   ...mataPelajaranSeleksiFormDefaults,
} as AppDefaultValues;

/** `min_lulus` opsional: kosong dikirim sebagai null, selain itu sebagai angka. */
export const transformPayload = (payload: AppDefaultValues) => {
   return {
      nama: payload.nama,
      min_lulus: payload.min_lulus === "" ? null : Number(payload.min_lulus),
   };
};

export const validateMinLulus = (value: string) => {
   if (value === "") return undefined;

   const number = Number(value);

   if (Number.isNaN(number)) return "Nilai minimal lulus harus berupa angka.";
   if (number < 0) return "Nilai minimal lulus tidak boleh kurang dari 0.";

   return undefined;
};

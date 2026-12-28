import { jenisSeleksiFormDefaults, transformJenisSeleksi, type JenisSeleksiFormValues } from "@/lib/types/jenis_seleksi";
import { kelulusan_jenis_seleksi } from "@/lib/types/kelulusan_jenis_seleksi";
import { enumToLabel } from "@/lib/utils";

export const endpoint = "/referensi/seleksi/jenis-seleksi";

type AppDefaultValues = JenisSeleksiFormValues;

export const defaultValues = {
   ...jenisSeleksiFormDefaults,
} as AppDefaultValues;

export const transformPayload = (payload: AppDefaultValues) => {
   return {
      ...transformJenisSeleksi({ ...payload }),
   };
};

export const optionsKelulusan = Object.values(kelulusan_jenis_seleksi).map((value) => ({
   value,
   label: enumToLabel(value),
}));

/**
 * Field pengaturan bertipe IYA/TIDAK. Dipakai bersama oleh form tambah, form edit,
 * dan kolom pengaturan pada tabel agar label selalu konsisten.
 */
export const pengaturanFields = [
   { name: "wajib_mengikuti", label: "Wajib Mengikuti", short: "Wajib" },
   { name: "menggunakan_ruangan", label: "Menggunakan Ruangan", short: "Ruangan" },
   { name: "bebas_tes", label: "Bebas Tes", short: "Bebas Tes" },
   { name: "cbt", label: "CBT", short: "CBT" },
   { name: "upload_berkas", label: "Upload Berkas", short: "Upload Berkas" },
] as const satisfies ReadonlyArray<{ name: keyof AppDefaultValues; label: string; short: string }>;

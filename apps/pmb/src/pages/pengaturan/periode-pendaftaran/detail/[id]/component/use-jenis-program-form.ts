import { composeValidators, required } from "@/hooks/validation-schema";
import { useMemo } from "react";
import { useFormOptions } from "../../../forms/use-form-options";
import { useJenisProgram } from "./use-jenis-program";

/** Id elemen `<form>` jenis program; tombol Simpan di header kartu detail men-submit lewat atribut `form`. */
export const JENIS_PROGRAM_FORM_ID = "jenis-program-form";

export type JenisProgramFormProps = {
   idPeriodePendaftaran: string;
   /** Dipanggil setelah simpan berhasil, untuk menutup form. */
   onSuccess: () => void;
   onPendingChange: (isPending: boolean) => void;
};

/** Membuat opsi angka 1..max untuk Select. */
const rangeOptions = (max: number) => Array.from({ length: max }, (_, i) => ({ value: String(i + 1), label: String(i + 1) }));

export const jumlahPilihanOptions = rangeOptions(5);
export const pilihanWajibOptions = rangeOptions(15);

export const requiredText = (value: unknown) => composeValidators(required)(String(value));

/** Pilihan wajib wajib diisi dan tidak melebihi jumlah pilihan. */
export const validatePilihanWajib = (value: unknown, jumlahPilihan: unknown) =>
   requiredText(value) ?? (Number(value) > Number(jumlahPilihan) ? "Tidak boleh melebihi jumlah pilihan." : undefined);

/**
 * Opsi form jenis program: jenis program referensi yang belum terdaftar pada periode ini.
 * `keepIdJenisProgram`: jenis program milik baris yang sedang diubah, tetap ditampilkan.
 */
export function useJenisProgramForm(idPeriodePendaftaran: string, keepIdJenisProgram?: string) {
   const { isLoading: isLoadingFormOptions, options } = useFormOptions();
   // Query sama dengan tabel, jadi diambil dari cache.
   const { usedIds, isLoading: isLoadingTerdaftar } = useJenisProgram(idPeriodePendaftaran);

   const optionsJenisProgram = useMemo(
      () =>
         options.jenisProgram
            .filter((item) => item.id === keepIdJenisProgram || !usedIds.includes(item.id))
            .map((item) => ({ value: item.id, kode: item.kode, nama: item.nama, label: `${item.kode} - ${item.nama}` })),
      [options.jenisProgram, usedIds, keepIdJenisProgram],
   );

   return {
      isLoading: isLoadingFormOptions || isLoadingTerdaftar,
      isLoadingFormOptions,
      optionsJenisProgram,
   };
}

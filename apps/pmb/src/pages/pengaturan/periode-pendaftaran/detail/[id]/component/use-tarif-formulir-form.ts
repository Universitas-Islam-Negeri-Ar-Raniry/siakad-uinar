import { composeValidators, required } from "@/hooks/validation-schema";
import { useMemo } from "react";
import { useJenisProgram } from "./use-jenis-program";
import { useTarifFormulir } from "./use-tarif-formulir";

/** Id elemen `<form>` tarif formulir; tombol Simpan di header kartu detail men-submit lewat atribut `form`. */
export const TARIF_FORMULIR_FORM_ID = "tarif-formulir-form";

export type TarifFormulirFormProps = {
   idPeriodePendaftaran: string;
   /** Dipanggil setelah simpan berhasil, untuk menutup form. */
   onSuccess: () => void;
   onPendingChange: (isPending: boolean) => void;
};

/** Nominal wajib, angka ≥ 0. */
export const validateNominal = (value: unknown) =>
   composeValidators(required)(String(value)) ??
   (Number(value) < 0 || Number.isNaN(Number(value)) ? "Nominal harus berupa angka positif." : undefined);

export const validateTanggalAkhir = (value: unknown) => composeValidators(required)(String(value));

/**
 * Opsi form tarif formulir: jenis program periode ini yang belum punya tarif.
 * `keepIdJenisProgram`: jenis program milik baris yang sedang diubah, tetap ditampilkan.
 */
export function useTarifFormulirForm(idPeriodePendaftaran: string, keepIdJenisProgram?: string) {
   const { results: jenisProgram, isLoading: isLoadingJenisProgram } = useJenisProgram(idPeriodePendaftaran);
   // Query sama dengan tabel, jadi diambil dari cache.
   const { usedIds, isLoading: isLoadingTarif } = useTarifFormulir(idPeriodePendaftaran);

   const optionsJenisProgram = useMemo(
      () =>
         jenisProgram
            .filter((item) => item.id === keepIdJenisProgram || !usedIds.includes(item.id))
            .map((item) => ({
               value: item.id,
               kode: item.jenis_program?.kode ?? "",
               nama: item.jenis_program?.nama ?? item.id,
               label: item.jenis_program ? `${item.jenis_program.kode} - ${item.jenis_program.nama}` : item.id,
            })),
      [jenisProgram, usedIds, keepIdJenisProgram],
   );

   return {
      isLoading: isLoadingJenisProgram || isLoadingTarif,
      isLoadingJenisProgram,
      jumlahJenisProgram: jenisProgram.length,
      optionsJenisProgram,
   };
}

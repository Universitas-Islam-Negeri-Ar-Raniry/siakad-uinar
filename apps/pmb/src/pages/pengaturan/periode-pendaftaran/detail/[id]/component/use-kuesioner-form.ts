import { useMemo } from "react";
import { useFormOptions } from "../../../forms/use-form-options";
import { useKuesioner } from "./use-kuesioner";

/** Id elemen `<form>` kuesioner; tombol Simpan di header kartu detail men-submit lewat atribut `form`. */
export const KUESIONER_FORM_ID = "kuesioner-form";

export type KuesionerFormProps = {
   idPeriodePendaftaran: string;
   /** Dipanggil setelah simpan berhasil, untuk menutup form. */
   onSuccess: () => void;
   onPendingChange: (isPending: boolean) => void;
};

/** Pertanyaan bisa panjang; label pilihan Combobox dipotong agar daftar tetap rapi. */
const MAX_LABEL = 90;
export const toKuesionerLabel = (kode: string, pertanyaan: string) =>
   `${kode} - ${pertanyaan.length > MAX_LABEL ? `${pertanyaan.slice(0, MAX_LABEL).trimEnd()}…` : pertanyaan}`;

/**
 * Opsi form kuesioner pada satu periode pendaftaran: kuesioner PMB yang belum terpasang.
 * `excludeId`: baris yang sedang diubah, agar kuesionernya tetap tampil sebagai pilihan.
 */
export function useKuesionerForm(idPeriodePendaftaran: string, excludeId?: string) {
   const { isLoading: isLoadingFormOptions, options } = useFormOptions();
   // Query sama dengan tabel, jadi diambil dari cache.
   const { results: terdaftar, isLoading: isLoadingTerdaftar } = useKuesioner(idPeriodePendaftaran);

   const optionsKuesioner = useMemo(() => {
      const used = new Set(terdaftar.filter((item) => item.id !== excludeId).map((item) => item.id_kuesioner_pmb));

      return options.kuesionerPmb
         .filter((item) => !used.has(item.id))
         .map((item) => ({ ...item, value: item.id, label: toKuesionerLabel(item.kode, item.pertanyaan) }));
   }, [options.kuesionerPmb, terdaftar, excludeId]);

   return {
      isLoading: isLoadingFormOptions || isLoadingTerdaftar,
      isLoadingFormOptions,
      optionsKuesioner,
   };
}

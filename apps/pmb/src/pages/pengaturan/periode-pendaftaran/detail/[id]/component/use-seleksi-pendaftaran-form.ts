import { composeValidators, required } from "@/hooks/validation-schema";
import { useMemo } from "react";
import { useFormOptions } from "../../../forms/use-form-options";
import { useSeleksiPendaftaran } from "./use-seleksi-pendaftaran";

/** Id elemen `<form>` seleksi pendaftaran; tombol Simpan di header kartu detail men-submit lewat atribut `form`. */
export const SELEKSI_PENDAFTARAN_FORM_ID = "seleksi-pendaftaran-form";

export type SeleksiPendaftaranFormProps = {
   idPeriodePendaftaran: string;
   /** Dipanggil setelah simpan berhasil, untuk menutup form. */
   onSuccess: () => void;
   onPendingChange: (isPending: boolean) => void;
};

export const requiredText = (value: unknown) => composeValidators(required)(String(value));

/** Urutan wajib bilangan bulat ≥ 1. */
export const validateUrutan = (value: unknown) => {
   const error = requiredText(value);
   if (error) return error;

   const number = Number(value);
   return Number.isInteger(number) && number >= 1 ? undefined : "Harus bilangan bulat minimal 1.";
};

/** Persentase wajib, 0 sampai 100. */
export const validatePersentase = (value: unknown) => {
   const error = requiredText(value);
   if (error) return error;

   const number = Number(value);
   return Number.isNaN(number) || number < 0 || number > 100 ? "Persentase antara 0 sampai 100." : undefined;
};

/**
 * Opsi & batasan form seleksi pendaftaran pada satu periode.
 * `excludeId`: baris yang sedang diubah, tidak ikut dihitung sebagai seleksi lain.
 */
export function useSeleksiPendaftaranForm(idPeriodePendaftaran: string, excludeId?: string) {
   const { isLoading: isLoadingFormOptions, options } = useFormOptions();
   // Query sama dengan tabel, jadi diambil dari cache.
   const { results: terdaftar, isLoading: isLoadingTerdaftar } = useSeleksiPendaftaran(idPeriodePendaftaran);

   // Seleksi lain pada periode ini (baris yang sedang diubah tidak ikut dihitung).
   const lain = useMemo(() => terdaftar.filter((item) => item.id !== excludeId), [terdaftar, excludeId]);
   const totalPersentaseLain = useMemo(() => lain.reduce((total, item) => total + (Number(item.persentase) || 0), 0), [lain]);
   const sisaPersentase = Math.max(0, 100 - totalPersentaseLain);
   const usedUrutan = useMemo(() => new Set(lain.map((item) => Number(item.urutan))), [lain]);

   // Jenis seleksi yang sudah terdaftar disembunyikan, kecuali milik baris yang sedang diubah.
   const optionsJenisSeleksi = useMemo(() => {
      const used = new Set(lain.map((item) => item.id_jenis_seleksi));

      return options.jenisSeleksi
         .filter((item) => !used.has(item.id))
         .map((item) => ({ value: item.id, kode: item.kode, nama: item.nama, label: `${item.kode} - ${item.nama}` }));
   }, [options.jenisSeleksi, lain]);

   // Pilihan urutan: cukup untuk semua jenis seleksi setelah urutan terbesar yang ada (termasuk milik baris yang diubah);
   // urutan milik seleksi lain tidak ditawarkan.
   const urutanSendiri = Number(terdaftar.find((item) => item.id === excludeId)?.urutan) || 0;
   const optionsUrutan = useMemo(() => {
      const batas = Math.max(urutanSendiri, ...usedUrutan) + optionsJenisSeleksi.length;
      return Array.from({ length: batas }, (_, index) => index + 1)
         .filter((urutan) => !usedUrutan.has(urutan))
         .map((urutan) => ({ value: String(urutan), label: String(urutan) }));
   }, [urutanSendiri, usedUrutan, optionsJenisSeleksi.length]);

   return {
      isLoading: isLoadingFormOptions || isLoadingTerdaftar,
      isLoadingFormOptions,
      optionsJenisSeleksi,
      totalPersentaseLain,
      sisaPersentase,
      usedUrutan,
      optionsUrutan,
   };
}

import { useCallback, useMemo } from "react";
import { useFormOptions } from "../../../forms/use-form-options";
import { useSyaratPendaftaran } from "./use-syarat-pendaftaran";

export type OptionItem = { value: string; label: string };

/** Opsi kode + nama; `kode` & `nama` dipakai tabel centang pada form tambah. */
export type SyaratSeleksiOptionItem = OptionItem & { kode: string; nama: string };

/** Id elemen `<form>` syarat pendaftaran; tombol Simpan di header kartu detail men-submit lewat atribut `form`. */
export const SYARAT_PENDAFTARAN_FORM_ID = "syarat-pendaftaran-form";

export type SyaratPendaftaranFormProps = {
   idPeriodePendaftaran: string;
   /** Dipanggil setelah simpan berhasil, untuk menutup form. */
   onSuccess: () => void;
   onPendingChange: (isPending: boolean) => void;
};

/**
 * Opsi form syarat pendaftaran pada satu periode pendaftaran.
 * `excludeId`: baris yang sedang diubah, agar syaratnya tidak dianggap sudah terdaftar.
 */
export function useSyaratPendaftaranForm(idPeriodePendaftaran: string, excludeId?: string) {
   const { isLoading: isLoadingFormOptions, options } = useFormOptions();

   const optionsJenisSyarat = useMemo<Array<OptionItem & { nama: string }>>(
      () => options.jenisSyaratSeleksi.map((item) => ({ value: item.id, label: `${item.kode} - ${item.nama}`, nama: item.nama })),
      [options.jenisSyaratSeleksi],
   );

   // Syarat yang sudah terdaftar per jenis syarat (query sama dengan tabel, diambil dari cache).
   const { results: terdaftar, isLoading: isLoadingTerdaftar } = useSyaratPendaftaran(idPeriodePendaftaran);

   /** `id_syarat_seleksi` yang sudah dipakai jenis syarat tertentu, kecuali baris yang sedang diubah. */
   const getUsedSyaratSeleksi = useCallback(
      (idJenisSyarat: string) =>
         new Set(
            terdaftar
               .filter((item) => item.id !== excludeId && item.id_jenis_syarat_seleksi === idJenisSyarat)
               .map((item) => item.id_syarat_seleksi),
         ),
      [terdaftar, excludeId],
   );

   /** Syarat seleksi yang belum terdaftar pada jenis syarat terpilih. */
   const getOptionsSyaratSeleksi = useCallback(
      (idJenisSyarat: string): SyaratSeleksiOptionItem[] => {
         const used = getUsedSyaratSeleksi(idJenisSyarat);

         return options.syaratSeleksi
            .filter((item) => !used.has(item.id))
            .map((item) => ({ value: item.id, kode: item.kode, nama: item.nama, label: `${item.kode} - ${item.nama}` }));
      },
      [options.syaratSeleksi, getUsedSyaratSeleksi],
   );

   return {
      isLoading: isLoadingFormOptions || isLoadingTerdaftar,
      isLoadingFormOptions,
      optionsJenisSyarat,
      getUsedSyaratSeleksi,
      getOptionsSyaratSeleksi,
   };
}

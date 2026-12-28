import { useCallback, useMemo } from "react";
import { useFormOptions } from "../../../forms/use-form-options";
import { useJenisProgram } from "./use-jenis-program";
import { useKomposisiSeleksi } from "./use-komposisi-seleksi";

export type OptionItem = { value: string; label: string };

/** Opsi kode + nama; `kode` & `nama` dipakai tabel centang pada form tambah. */
export type KodeNamaOptionItem = OptionItem & { kode: string; nama: string };

/** Id elemen `<form>` komposisi seleksi; tombol Simpan di header kartu detail men-submit lewat atribut `form`. */
export const KOMPOSISI_SELEKSI_FORM_ID = "komposisi-seleksi-form";

export type KomposisiSeleksiFormProps = {
   idPeriodePendaftaran: string;
   /** Dipanggil setelah simpan berhasil, untuk menutup form. */
   onSuccess: () => void;
   onPendingChange: (isPending: boolean) => void;
};

/** Opsi form komposisi seleksi pada satu periode pendaftaran. */
export function useKomposisiSeleksiForm(idPeriodePendaftaran: string) {
   const { isLoading: isLoadingFormOptions, options } = useFormOptions();

   // Pilihan jenis program diambil dari jenis program yang terdaftar pada periode ini.
   const { results: jenisProgram, isLoading: isLoadingJenisProgram } = useJenisProgram(idPeriodePendaftaran);
   const optionsJenisProgram = useMemo<Array<OptionItem & { nama: string }>>(
      () =>
         jenisProgram.map((item) => ({
            value: item.id,
            label: item.jenis_program ? `${item.jenis_program.kode} - ${item.jenis_program.nama}` : item.id,
            nama: item.jenis_program?.nama ?? item.id,
         })),
      [jenisProgram],
   );

   const optionsKomposisiSeleksi = useMemo<KodeNamaOptionItem[]>(
      () => options.komposisiSeleksi.map((item) => ({ value: item.id, kode: item.kode, nama: item.nama, label: `${item.kode} - ${item.nama}` })),
      [options.komposisiSeleksi],
   );

   // Pilihan jenis seleksi dari semua data referensi, tidak terikat seleksi pendaftaran periode ini.
   const optionsJenisSeleksi = useMemo<KodeNamaOptionItem[]>(
      () => options.jenisSeleksi.map((item) => ({ value: item.id, kode: item.kode, nama: item.nama, label: `${item.kode} - ${item.nama}` })),
      [options.jenisSeleksi],
   );

   // Komposisi yang sudah terdaftar (query sama dengan tabel, diambil dari cache).
   const { results: terdaftar, isLoading: isLoadingTerdaftar } = useKomposisiSeleksi(idPeriodePendaftaran);

   /** `id_komposisi_seleksi` yang sudah terdaftar pada pasangan jenis program + jenis seleksi. */
   const getUsedKomposisiSeleksi = useCallback(
      (idJenisProgram: string, idJenisSeleksi: string) =>
         new Set(
            terdaftar
               .filter(
                  (item) =>
                     item.id_jenis_program_periode_pendaftaran === idJenisProgram &&
                     item.id_jenis_seleksi === idJenisSeleksi,
               )
               .map((item) => item.id_komposisi_seleksi),
         ),
      [terdaftar],
   );

   /** Komposisi seleksi yang belum terdaftar pada pasangan jenis program + jenis seleksi terpilih. */
   const getOptionsKomposisiSeleksi = useCallback(
      (idJenisProgram: string, idJenisSeleksi: string): KodeNamaOptionItem[] => {
         const used = getUsedKomposisiSeleksi(idJenisProgram, idJenisSeleksi);
         return optionsKomposisiSeleksi.filter((item) => !used.has(item.value));
      },
      [optionsKomposisiSeleksi, getUsedKomposisiSeleksi],
   );

   return {
      isLoading: isLoadingFormOptions || isLoadingTerdaftar,
      isLoadingJenisProgram,
      optionsJenisProgram,
      optionsKomposisiSeleksi,
      optionsJenisSeleksi,
      getUsedKomposisiSeleksi,
      getOptionsKomposisiSeleksi,
   };
}

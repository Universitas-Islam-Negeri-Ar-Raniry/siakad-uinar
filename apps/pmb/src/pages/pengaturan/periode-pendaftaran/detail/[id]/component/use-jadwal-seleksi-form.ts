import { useMemo } from "react";
import { useJenisProgram } from "./use-jenis-program";
import { useSeleksiPendaftaran } from "./use-seleksi-pendaftaran";
import { requiredText } from "./use-seleksi-pendaftaran-form";

export { requiredText };

/** Id elemen `<form>` jadwal seleksi; tombol Simpan di header kartu detail men-submit lewat atribut `form`. */
export const JADWAL_SELEKSI_FORM_ID = "jadwal-seleksi-form";

export type JadwalSeleksiFormProps = {
   idPeriodePendaftaran: string;
   /** Dipanggil setelah simpan berhasil, untuk menutup form. */
   onSuccess: () => void;
   onPendingChange: (isPending: boolean) => void;
};

/** Tanggal selesai tidak sebelum tanggal mulai (format `yyyy-MM-dd`, bisa dibandingkan sebagai string). */
export const validateTanggalSelesai = (value: string, tanggalMulai: string) =>
   requiredText(value) ?? (value < tanggalMulai ? "Tanggal selesai tidak boleh sebelum tanggal mulai." : undefined);

/** Pada hari yang sama, jam selesai harus setelah jam mulai. */
export const validateJamSelesai = (value: string, jamMulai: string, hariSama: boolean) =>
   requiredText(value) ?? (hariSama && value <= jamMulai ? "Jam selesai harus setelah jam mulai." : undefined);

/** Opsi form jadwal seleksi pada satu periode: tahapan seleksi dan jenis program periode. */
export function useJadwalSeleksiForm(idPeriodePendaftaran: string) {
   // Query sama dengan tab Seleksi Pendaftaran & Jenis Program, jadi diambil dari cache.
   const { results: seleksi, isLoading: isLoadingSeleksi } = useSeleksiPendaftaran(idPeriodePendaftaran);
   const { results: jenisProgram, isLoading: isLoadingJenisProgram } = useJenisProgram(idPeriodePendaftaran);

   const optionsSeleksi = useMemo(
      () =>
         seleksi
            .toSorted((a, b) => Number(a.urutan) - Number(b.urutan))
            .map((item) => ({
               value: item.id,
               label: `${String(item.urutan)}. ${item.jenis_seleksi?.nama ?? "-"}`,
            })),
      [seleksi],
   );

   const optionsJenisProgram = useMemo(
      () =>
         jenisProgram.map((item) => ({
            value: item.id,
            label: item.jenis_program ? `${item.jenis_program.kode} - ${item.jenis_program.nama}` : "-",
         })),
      [jenisProgram],
   );

   return {
      isLoading: isLoadingSeleksi || isLoadingJenisProgram,
      optionsSeleksi,
      optionsJenisProgram,
   };
}

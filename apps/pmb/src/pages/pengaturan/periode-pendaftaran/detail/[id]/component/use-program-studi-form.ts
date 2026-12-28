import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useCallback, useMemo } from "react";
import { useFormOptions } from "../../../forms/use-form-options";
import { endpoint, type PeriodePendaftaranRow } from "../../../utils";
import { useJenisProgram } from "./use-jenis-program";
import { useProgramStudi } from "./use-program-studi";

export type OptionItem = { value: string; label: string };

/** Opsi prodi; `kode`, `nama`, `jenjang` dipakai tabel centang pada form tambah. */
export type ProgramStudiOptionItem = OptionItem & { kode: string; nama: string; jenjang: string | null };

/** Id elemen `<form>` program studi; tombol Simpan di header kartu detail men-submit lewat atribut `form`. */
export const PROGRAM_STUDI_FORM_ID = "program-studi-form";

export type ProgramStudiFormProps = {
   idPeriodePendaftaran: string;
   /** Dipanggil setelah simpan berhasil, untuk menutup form. */
   onSuccess: () => void;
   onPendingChange: (isPending: boolean) => void;
};

/** Validasi bilangan bulat dengan batas bawah; nilai kosong dibiarkan ke validator `required`. */
export const integerMin = (min: number) => (value: string) => {
   if (value === "") return undefined;

   const number = Number(value);
   return Number.isInteger(number) && number >= min ? undefined : `Harus bilangan bulat minimal ${min}.`;
};

/**
 * Opsi form program studi pada satu periode pendaftaran.
 * `excludeId`: baris yang sedang diubah, agar prodinya tidak dianggap sudah terdaftar.
 */
export function useProgramStudiForm(idPeriodePendaftaran: string, excludeId?: string) {
   const { isLoading: isLoadingFormOptions, options } = useFormOptions();
   // Detail periode memakai query key yang sama dengan halaman detail, jadi diambil dari cache.
   const { content: periode, isLoading: isLoadingPeriode } = useGetQueryDetail<PeriodePendaftaranRow>({
      endpoint,
      id: idPeriodePendaftaran,
   });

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

   // Prodi yang sudah terdaftar per jenis program pada periode ini (query sama dengan tabel, diambil dari cache).
   const { results: terdaftar, isLoading: isLoadingTerdaftar } = useProgramStudi(idPeriodePendaftaran);

   /** `id_program_studi` yang sudah dipakai jenis program tertentu, kecuali baris yang sedang diubah. */
   const getUsedProgramStudi = useCallback(
      (idJenisProgram: string) =>
         new Set(
            terdaftar
               .filter((item) => item.id !== excludeId && item.id_jenis_program_periode_pendaftaran === idJenisProgram)
               .map((item) => item.id_program_studi),
         ),
      [terdaftar, excludeId],
   );

   const idTingkatPend = periode?.id_tingkat_pend;

   /**
    * Hanya prodi dengan jenjang yang sama dengan tingkat pendidikan periode dan belum terdaftar pada jenis
    * program terpilih. `keepId` (prodi milik baris yang sedang diubah) tetap ditampilkan.
    */
   const getOptionsProgramStudi = useCallback(
      (idJenisProgram: string, keepId?: string): ProgramStudiOptionItem[] => {
         const used = getUsedProgramStudi(idJenisProgram);

         return options.programStudi
            .filter(
               (item) => !used.has(item.id) && (item.id === keepId || (idTingkatPend != null && item.id_jenjang_pend === idTingkatPend)),
            )
            .map((item) => ({
               value: String(item.id),
               kode: item.kode,
               nama: item.nama,
               jenjang: item.tingkat_pend?.jenjang ?? null,
               label: `${item.kode} - ${item.nama}${item.tingkat_pend?.jenjang ? ` (${item.tingkat_pend.jenjang})` : ""}`,
            }));
      },
      [options.programStudi, idTingkatPend, getUsedProgramStudi],
   );

   // Dua digit terakhir tahun periode; `id_periode` berformat tahun + semester, mis. 20261 → "26".
   const tahunPeriode = String(periode?.id_periode ?? "").slice(2, 4);

   /**
    * Prefix NIM = 2 digit tahun periode + kode fakultas + nomor urut prodi, mis. "26" + "10" + "08" = "261008".
    * Bagian yang belum ada dilewati (mis. nomor urut kosong → "2610"), lalu dilengkapi manual.
    */
   const generatePrefixNim = useCallback(
      (idProgramStudi: number | string) => {
         const prodi = options.programStudi.find((item) => item.id === String(idProgramStudi));
         const kodeFakultas = prodi?.fakultas?.kode ?? "";
         const nomorUrut = prodi?.nomor_urut ?? "";

         return `${tahunPeriode.length === 2 ? tahunPeriode : ""}${kodeFakultas}${nomorUrut}`;
      },
      [options.programStudi, tahunPeriode],
   );

   return {
      isLoading: isLoadingFormOptions || isLoadingPeriode || isLoadingTerdaftar,
      isLoadingJenisProgram,
      optionsJenisProgram,
      getUsedProgramStudi,
      getOptionsProgramStudi,
      generatePrefixNim,
   };
}

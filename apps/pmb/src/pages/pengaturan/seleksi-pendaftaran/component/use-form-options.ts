import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { formatNumber } from "@/lib/utils";
import { useMemo } from "react";
import { endpoint, type ContentOptions, type OptionItem } from "../utils";

/** Opsi filter dan dialog ubah dari `/form-options`; halaman dan dialog memakai query key yang sama, jadi hanya satu request. */
export function useFormOptions() {
   const { content, isLoading } = useGetQueryDetail<ContentOptions>({
      endpoint,
      id: "form-options",
   });

   // Label "periode · gelombang · jalur", mis. "2026/2027 Ganjil · Gelombang 1 · SNBP".
   const optionsPeriodePendaftaran = useMemo<OptionItem[]>(
      () =>
         (content?.periode_pendaftaran ?? []).map((item) => ({
            value: item.id,
            label: [item.periode?.nama, item.gelombang?.nama, item.jalur_pendaftaran?.nama].filter(Boolean).join(" · ") || item.id,
         })),
      [content?.periode_pendaftaran],
   );

   const optionsJenisSeleksi = useMemo<OptionItem[]>(
      () => (content?.jenis_seleksi ?? []).map((item) => ({ value: item.id, label: `${item.kode} - ${item.nama}` })),
      [content?.jenis_seleksi],
   );

   // Kapasitas terkecil lebih dulu (lalu kode), agar ruang yang paling pas muncul di atas.
   const optionsRuangKuliah = useMemo(
      () =>
         (content?.ruang_kuliah ?? [])
            .toSorted((a, b) => Number(a.kapasitas) - Number(b.kapasitas) || a.kode.localeCompare(b.kode))
            .map((item) => ({
               value: String(item.id),
               kapasitas: Number(item.kapasitas),
               label: `${item.kode}${item.nama ? ` - ${item.nama}` : ""} (kapasitas ${formatNumber(item.kapasitas)})`,
            })),
      [content?.ruang_kuliah],
   );

   // Jenis program per periode; filter jenis program hanya aktif setelah periode dipilih.
   const optionsJenisProgramByPeriode = useMemo(
      () =>
         new Map<string, OptionItem[]>(
            (content?.periode_pendaftaran ?? []).map((item) => [
               item.id,
               item.jenis_program_periode_pendaftaran.map((jp) => ({
                  value: jp.id,
                  label: jp.jenis_program ? `${jp.jenis_program.kode} - ${jp.jenis_program.nama}` : jp.id,
               })),
            ]),
         ),
      [content?.periode_pendaftaran],
   );

   return { isLoading, optionsPeriodePendaftaran, optionsJenisSeleksi, optionsRuangKuliah, optionsJenisProgramByPeriode };
}

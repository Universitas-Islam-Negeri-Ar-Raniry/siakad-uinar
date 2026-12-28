import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { formatNumber } from "@/lib/utils";
import { useMemo } from "react";
import { endpoint, type ContentOptions, type OptionItem } from "../utils";

export type RuangOption = OptionItem & { kapasitas: number };

type PeriodeOptions = { seleksi: OptionItem[]; jenisProgram: OptionItem[] };

/** Opsi filter dan form dari `/form-options`; halaman list dan form memakai query key yang sama, jadi hanya satu request. */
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
   const optionsRuangKuliah = useMemo<RuangOption[]>(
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

   // Tahapan seleksi dan jenis program terikat periode, jadi disiapkan per id periode.
   const optionsByPeriode = useMemo(
      () =>
         new Map<string, PeriodeOptions>(
            (content?.periode_pendaftaran ?? []).map((item) => [
               item.id,
               {
                  seleksi: item.seleksi_pendaftaran.map((seleksi) => ({
                     value: seleksi.id,
                     label: `${String(seleksi.urutan)}. ${seleksi.jenis_seleksi?.nama ?? "-"}`,
                  })),
                  jenisProgram: item.jenis_program_periode_pendaftaran.map((jp) => ({
                     value: jp.id,
                     label: jp.jenis_program ? `${jp.jenis_program.kode} - ${jp.jenis_program.nama}` : jp.id,
                  })),
               },
            ]),
         ),
      [content?.periode_pendaftaran],
   );

   return { isLoading, optionsPeriodePendaftaran, optionsJenisSeleksi, optionsRuangKuliah, optionsByPeriode };
}

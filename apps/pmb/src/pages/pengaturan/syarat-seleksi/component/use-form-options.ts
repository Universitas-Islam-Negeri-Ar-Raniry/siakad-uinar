import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useMemo } from "react";
import { endpoint, labelPeriode, type ContentOptions, type OptionItem } from "../utils";

/** Opsi filter dari `/form-options`. */
export function useFormOptions() {
   const { content, isLoading } = useGetQueryDetail<ContentOptions>({
      endpoint,
      id: "form-options",
   });

   const optionsPeriodePendaftaran = useMemo<OptionItem[]>(
      () => (content?.periode_pendaftaran ?? []).map((item) => ({ value: item.id, label: labelPeriode(item) })),
      [content?.periode_pendaftaran],
   );

   const optionsJenisSyarat = useMemo<OptionItem[]>(
      () => (content?.jenis_syarat_seleksi ?? []).map((item) => ({ value: item.id, label: `${item.kode} - ${item.nama}` })),
      [content?.jenis_syarat_seleksi],
   );

   return { isLoading, optionsPeriodePendaftaran, optionsJenisSyarat };
}

import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { endpoint, type FormOptions } from "../utils";

/** Opsi periode, prodi, dan tahun kurikulum dari `/form-options`. */
export function useFormOptions() {
   const { content, isLoading } = useGetQueryDetail<FormOptions>({ endpoint, id: "form-options" });
   return { isLoading, data: content?.periode_pendaftaran ? content : undefined };
}

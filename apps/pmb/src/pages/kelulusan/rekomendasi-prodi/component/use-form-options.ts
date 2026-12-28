import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import type { FormOptions } from "../../registrasi-ulang/utils";
import { endpoint } from "../utils";

/** Opsi periode dan jenis program dari `/form-options`. */
export function useFormOptions() {
   const { content, isLoading } = useGetQueryDetail<FormOptions>({ endpoint, id: "form-options" });
   return { isLoading, data: content?.periode_pendaftaran ? content : undefined };
}

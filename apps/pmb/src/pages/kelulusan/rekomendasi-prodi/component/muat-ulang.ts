import { queryClient } from "@/hooks/queryClient";
import { perluMuatUlang } from "../utils";

/** Muat ulang daftar, ringkasan, dan tab Kelulusan periode setelah rekomendasi berubah. */
export const muatUlangRekomendasi = () => queryClient.invalidateQueries({ predicate: (q) => perluMuatUlang(String(q.queryKey[0] ?? "")) });

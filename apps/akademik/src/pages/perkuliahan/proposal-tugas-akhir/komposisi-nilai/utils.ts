import type { TingkatPend } from "@/lib/types/tingkat_pend";
import type { UnsurNilaiProposal } from "@/lib/types/unsur_nilai_proposal";

export const endpoint = "/perkuliahan/proposal-tugas-akhir/komposisi-nilai";

export interface ContentOptions {
   tingkat_pend: TingkatPend[];
   unsur_nilai_proposal: UnsurNilaiProposal[];
}

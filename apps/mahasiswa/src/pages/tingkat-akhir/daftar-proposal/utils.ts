import type { PembimbingProposal } from "@/lib/types/pembimbing_proposal";
import type { ProposalTugasAkhir } from "@/lib/types/proposal_tugas_akhir";

export const endpoint = "/tingkat-akhir/daftar-proposal";

type Proposal = Pick<
   ProposalTugasAkhir,
   "id" | "judul" | "judul_en" | "topik" | "topik_en" | "abstrak" | "status" | "tanggal_pengajuan"
> & {
   pembimbing_proposal: Pick<PembimbingProposal, "id" | "nip_dosen" | "nama_dosen" | "pembiming_ke">[];
};

export interface DaftarProposal {
   proposal?: Proposal | null;
}

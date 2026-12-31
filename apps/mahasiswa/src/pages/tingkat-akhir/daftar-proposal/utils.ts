import type { PembimbingProposal } from "@/lib/types/pembimbing_proposal";
import type { ProposalTugasAkhir } from "@/lib/types/proposal_tugas_akhir";

export const endpoint = "/tingkat-akhir/daftar-proposal";

type Proposal = Pick<
   ProposalTugasAkhir,
   "id" | "judul" | "judul_en" | "topik" | "topik_en" | "abstrak" | "status" | "catatan" | "tanggal_pengajuan"
> & {
   pembimbing_proposal: Pick<PembimbingProposal, "id" | "nip_dosen" | "nama_dosen" | "pembiming_ke">[];
};

export interface Pengajuan {
   boleh: boolean;
   /** Alasan tidak bisa mengajukan; null bila boleh. */
   alasan: string | null;
   minimal_sks_lulus: number | null;
   sks_lulus: number;
}

export interface DaftarProposal {
   pengajuan?: Pengajuan;
   proposal?: Proposal | null;
}

export const defaultValues = {
   topik: "",
   topik_en: "",
   judul: "",
   judul_en: "",
   abstrak: "",
};

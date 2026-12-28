import type { ProposalTugasAkhir } from "./proposal_tugas_akhir";
import { createFormTransformer } from "../createFormTransformer";

export interface PembingProposal {
   id: number;
   id_proposal_tugas_akhir: number;
   nip_dosen: string;
   nama_dosen?: string;
   pembiming_ke: number;
   create_at?: Date;
   update_at?: Date;
   user_modified?: string;
   proposal_tugas_akhir: ProposalTugasAkhir;
}

export type PembingProposalPayload = Omit<
   PembingProposal,
   "id" | "proposal_tugas_akhir"
>;

const pembingProposalFormatDateValue = (value: unknown) => {
   if (!value) {
      return "";
   }

   if (value instanceof Date) {
      return value.toISOString().slice(0, 10);
   }

   return String(value).slice(0, 10);
};

export interface PembingProposalFormValues {
   id_proposal_tugas_akhir: string;
   nip_dosen: string;
   nama_dosen: string;
   pembiming_ke: string;
   create_at: string;
   update_at: string;
   user_modified: string;
}

export const pembingProposalFormDefaults: PembingProposalFormValues = {
   id_proposal_tugas_akhir: "",
   nip_dosen: "",
   nama_dosen: "",
   pembiming_ke: "",
   create_at: "",
   update_at: "",
   user_modified: "",
};

export const mapPembingProposalToFormValues = (value: Partial<PembingProposalPayload> | null | undefined): PembingProposalFormValues => ({
   id_proposal_tugas_akhir: String(value?.id_proposal_tugas_akhir ?? ""),
   nip_dosen: String(value?.nip_dosen ?? ""),
   nama_dosen: String(value?.nama_dosen ?? ""),
   pembiming_ke: String(value?.pembiming_ke ?? ""),
   create_at: pembingProposalFormatDateValue(value?.create_at),
   update_at: pembingProposalFormatDateValue(value?.update_at),
   user_modified: String(value?.user_modified ?? ""),
});

export const transformPembingProposal = createFormTransformer<PembingProposalPayload>({numeric: [
      "id_proposal_tugas_akhir",
      "pembiming_ke"
   ],

   date: [
      "create_at",
      "update_at"
   ]});

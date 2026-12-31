import { transformPembimbingProposal, type PembimbingProposalFormValues } from "@/lib/types/pembimbing_proposal";
import type { ProposalTugasAkhir } from "@/lib/types/proposal_tugas_akhir";
import { Award, CalendarDays, ClipboardCheck, FileText, GraduationCap, MessageSquare, MessagesSquare } from "lucide-react";
import type { Dispatch, SetStateAction } from "react";

export const endpoint = "/perkuliahan/proposal-tugas-akhir/daftar";

export const defaultParams = {
   search: "",
   status: "",
};

export type Params = typeof defaultParams;

export interface FilterParams {
   params: Params;
   search: string;
   handleSearch: () => void;
   setSearch: Dispatch<SetStateAction<string>>;
   setParams: Dispatch<SetStateAction<Params>>;
}

export type TabsMenuDetailValue =
   "data-proposal" | "bimbingan-proposal" | "rekap-percakapan-bimbingan" | "syarat-ujian" | "jadwal-ujian" | "nilai-ujian" | "nilai-akhir";

export const tabsMenusDetail = [
   {
      label: "Data Proposal",
      value: "data-proposal",
      icon: FileText,
   },
   {
      label: "Bimbingan Proposal",
      value: "bimbingan-proposal",
      icon: MessageSquare,
   },
   {
      label: "Rekap Percakapan Bimbingan",
      value: "rekap-percakapan-bimbingan",
      icon: MessagesSquare,
   },
   {
      label: "Syarat Ujian",
      value: "syarat-ujian",
      icon: ClipboardCheck,
   },
   {
      label: "Jadwal Ujian",
      value: "jadwal-ujian",
      icon: CalendarDays,
   },
   {
      label: "Nilai Ujian",
      value: "nilai-ujian",
      icon: GraduationCap,
   },
   {
      label: "Nilai Akhir",
      value: "nilai-akhir",
      icon: Award,
   },
];

export interface CardActionProps {
   tabActive: TabsMenuDetailValue;
   setOpenForms: (val: boolean) => void;
   openForms: boolean;
   isPending: boolean;
   handleSubmit: () => void;
}

type PembimbingProposalRow = Array<PembimbingProposalFormValues>;

type AppFormValues = {
   pembimbing_proposal: PembimbingProposalRow;
};

export const appFormValues = (): AppFormValues => ({
   pembimbing_proposal: [],
});

export const transformSubmitValues = (tabActive: TabsMenuDetailValue, value: AppFormValues) => {
   switch (tabActive) {
      case "bimbingan-proposal":
         return {
            pembimbing_proposal:
               value.pembimbing_proposal.map((item) => {
                  const { ...valuePembimbingProposal } = item;

                  return { ...transformPembimbingProposal(valuePembimbingProposal) };
               }) ?? [],
         };
      default:
         return {};
   }
};

export interface ProposalTugasAkhirDetailProps extends ProposalTugasAkhir {
   sks_lulus: number;
}

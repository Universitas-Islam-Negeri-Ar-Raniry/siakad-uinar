import type { AturanProposal } from "@/lib/types/aturan_proposal";
import type { JenisAktivitasMahasiswa } from "@/lib/types/jenis_aktivitas_mahasiswa";
import type { Periode } from "@/lib/types/periode";
import type { ProgramStudi } from "@/lib/types/program_studi";
import type { ReferensiTugasAkhir } from "@/lib/types/referensi_tugas_akhir";
import { transformSyaratProposal, type SyaratProposalFormValues } from "@/lib/types/syarat_proposal";
import {
   transformTahapAturanProposal,
   type TahapAturanProposal,
   type TahapAturanProposalFormValues,
} from "@/lib/types/tahap_aturan_proposal";
import type { TahapProposal } from "@/lib/types/tahap_proposal";
import { ClipboardCheck, ListChecks, Settings2 } from "lucide-react";

export const endpoint = "/perkuliahan/proposal-tugas-akhir/aturan";

export interface ContentOptions {
   periode: Periode;
   jenis_aktivitas_mahasiswa: JenisAktivitasMahasiswa[];
   program_studi: ProgramStudi[];
   tahap_proposal?: TahapProposal[];
   tahap_aturan_proposal?: TahapAturanProposal[];
   referensi_tugas_akhir?: ReferensiTugasAkhir[];
}

export type TabsMenuDetailValue = "detail-settings" | "detail-tahap" | "syarat-proposal";

export const detailTabLists = [
   { value: "detail-settings", label: "Detail Settings", icon: Settings2 },
   { value: "detail-tahap", label: "Detail Tahap", icon: ListChecks },
   { value: "syarat-proposal", label: "Syarat Proposal", icon: ClipboardCheck },
];

interface AppFormValues extends TahapAturanProposalFormValues, SyaratProposalFormValues {}

export const appFormValues = {} as AppFormValues;

export const transformDefaultValues = (tabActive: string, value: Record<string, string>) => {
   switch (tabActive) {
      case "detail-tahap":
         return transformTahapAturanProposal({ ...value });

      case "syarat-proposal":
         return transformSyaratProposal({ ...value });

      default:
         return {};
   }
};

export interface CardActionInterface {
   openForms: boolean;
   setOpenForms: (value: boolean) => void;
   isPending: boolean;
   handleSubmit: () => void;
   setIDEdit: (id: string) => void;
   tabActive: string;
   jumlah_detail_tahap: number;
}

export interface DetailAturanProposalProps extends AturanProposal {
   _count: {
      tahap_aturan_proposal: number;
   };
}

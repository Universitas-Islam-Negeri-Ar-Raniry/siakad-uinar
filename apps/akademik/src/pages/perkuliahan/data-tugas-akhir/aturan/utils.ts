import { Settings2, ListChecks, ClipboardCheck, ChartPie } from "lucide-react";
import type { Fakultas } from "@/lib/types/fakultas";
import type { JenisAktivitasMahasiswa } from "@/lib/types/jenis_aktivitas_mahasiswa";
import type { Periode } from "@/lib/types/periode";
import type { ProgramStudi } from "@/lib/types/program_studi";
import type { Dispatch, SetStateAction } from "react";
import {
   transformTahapAturanTugasAkhir,
   tahapAturanTugasAkhirFormDefaults,
   type TahapAturanTugasAkhirFormValues,
} from "@/lib/types/tahap_aturan_tugas_akhir";
import type { TahapTugasAkhir } from "@/lib/types/tahap_tugas_akhir";
import { syaratTugasAkhirFormDefaults, transformSyaratTugasAkhir, type SyaratTugasAkhirFormValues } from "@/lib/types/syarat_tugas_akhir";
import type { ReferensiTugasAkhir } from "@/lib/types/referensi_tugas_akhir";
import type { UnsurNilaiTugasAkhir } from "@/lib/types/unsur_nilai_tugas_akhir";
import {
   transformKomponenKomposisiNilaiTa,
   type KomponenKomposisiNilaiTaFormValues,
} from "@/lib/types/komponen_komposisi_nilai_ta";
import type { JenisKomposisiNilaiTa } from "@/lib/types/jenis_komposisi_nilai_ta";
import {
   transformKomposisiNilaiTugasAkhir,
   type KomposisiNilaiTugasAkhirFormValues,
} from "@/lib/types/komposisi_nilai_tugas_akhir";

export const endpoint = "/perkuliahan/data-tugas-akhir/aturan";

export interface ContentOptionsForms {
   fakultas?: Fakultas[];
   program_studi?: ProgramStudi[];
   periode?: Periode[];
   jenis_aktivitas_mahasiswa?: JenisAktivitasMahasiswa[];
   tahap_tugas_akhir?: TahapTugasAkhir[];
   referensi_tugas_akhir?: ReferensiTugasAkhir[];
   unsur_nilai_tugas_akhir?: UnsurNilaiTugasAkhir[];
}

export interface ContentOptions {
   periode?: Periode[];
   fakultas?: Fakultas[];
   program_studi?: ProgramStudi[];
   jenis_aktivitas_mahasiswa?: JenisAktivitasMahasiswa[];
}

export type TabsActive = "detail-konfigurasi" | "detail-tahap" | "syarat-tugas-akhir" | "komposisi-nilai-tugas-akhir";

export const TAB_DETAIL_MENU_ITEMS = [
   {
      value: "detail-konfigurasi",
      label: "Detail Konfigurasi",
      icon: Settings2,
   },
   {
      value: "detail-tahap",
      label: "Detail Tahap",
      icon: ListChecks,
   },
   {
      value: "syarat-tugas-akhir",
      label: "Syarat Tugas Akhir",
      icon: ClipboardCheck,
   },
   {
      value: "komposisi-nilai-tugas-akhir",
      label: "Komposisi Nilai Tugas Akhir",
      icon: ChartPie,
   },
];

export interface CardActionsConfig {
   tabActive: TabsActive;
   openForms: boolean;
   setOpenForms: Dispatch<SetStateAction<boolean>>;
   setDetailID: Dispatch<SetStateAction<string>>;
   isPending: boolean;
   handleSubmit: () => void;
}

export type AppFormValuesDetail = TahapAturanTugasAkhirFormValues &
   SyaratTugasAkhirFormValues & {
      komposisi_nilai: Array<
         KomponenKomposisiNilaiTaFormValues & { checked: boolean } & Record<
               Lowercase<JenisKomposisiNilaiTa>,
               KomposisiNilaiTugasAkhirFormValues[]
            >
      >;
   };

export const appFormsValuesDetail: AppFormValuesDetail = {
   ...tahapAturanTugasAkhirFormDefaults,
   ...syaratTugasAkhirFormDefaults,
   komposisi_nilai: [],
};

export const transformKomposisiNilai = (payload: AppFormValuesDetail["komposisi_nilai"]) => {
   return payload.map((item) => ({
      ...transformKomponenKomposisiNilaiTa({ ...item }),
      checked: item.checked,
      penguji: (item.penguji ?? []).map((row) => transformKomposisiNilaiTugasAkhir({ ...row })),
      pembimbing: (item.pembimbing ?? []).map((row) => transformKomposisiNilaiTugasAkhir({ ...row })),
   }));
};

export const transformAppFormValues = (tabAcive: TabsActive, payload: AppFormValuesDetail) => {
   switch (tabAcive) {
      case "detail-tahap":
         return transformTahapAturanTugasAkhir({ ...payload });
      case "syarat-tugas-akhir":
         return transformSyaratTugasAkhir({ ...payload });
      case "komposisi-nilai-tugas-akhir":
         return {
            komposisi_nilai: transformKomposisiNilai(payload.komposisi_nilai),
         };
      default:
         return {};
   }
};

export const defaultParams = {
   search: "",
   id_periode: "",
   id_jenis_aktivitas_mahasiswa: "",
   level: "",
   id_fakultas: "",
   id_program_studi: "",
   unit: "",
};

export type Params = typeof defaultParams;

export interface FilterParams {
   params: Params;
   search: string;
   handleSearch: () => void;
   setSearch: Dispatch<SetStateAction<string>>;
   setParams: Dispatch<SetStateAction<Params>>;
}

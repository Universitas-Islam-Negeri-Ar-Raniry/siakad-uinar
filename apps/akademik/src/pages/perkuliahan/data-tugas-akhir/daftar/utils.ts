import {
   dosenPembimbingTaFormDefaults,
   transformDosenPembimbingTa,
   type DosenPembimbingTa,
   type DosenPembimbingTaFormValues,
} from "@/lib/types/dosen_pembimbing_ta";
import { transformDosenPengujiTa, type DosenPengujiTaFormValues } from "@/lib/types/dosen_penguji_ta";
import { jadwalUjianTaFormDefaults, transformJadwalUjianTa, type JadwalUjianTaFormValues } from "@/lib/types/jadwal_ujian_ta";
import type { JenisKomposisiNilaiTa } from "@/lib/types/jenis_komposisi_nilai_ta";
import type { KomposisiNilaiTugasAkhirFormValues } from "@/lib/types/komposisi_nilai_tugas_akhir";
import {
   konsultasiBimbinganTaFormDefaults,
   transformKonsultasiBimbinganTa,
   type KonsultasiBimbinganTaFormValues,
} from "@/lib/types/konsultasi_bimbingan_ta";
import type { NilaiDosenPembimbingTaFormValues } from "@/lib/types/nilai_dosen_pembimbing_ta";
import type { NilaiDosenPengujiTaFormValues } from "@/lib/types/nilai_dosen_penguji_ta";
import type { Periode } from "@/lib/types/periode";
import type { SlotWaktu } from "@/lib/types/slot_waktu";
import { transformTugasAkhir, tugasAkhirFormDefaults, type TugasAkhirFormValues } from "@/lib/types/tugas_akhir";
import type { UnsurNilaiTugasAkhirFormValues } from "@/lib/types/unsur_nilai_tugas_akhir";
import {
   CalendarDays,
   ClipboardCheck,
   FileText,
   History,
   MessageSquareText,
   NotebookTabs,
   UserRoundCheck,
   UserRoundCog,
} from "lucide-react";
import type { Dispatch, SetStateAction } from "react";
import type { BimbinganDilihat } from "./syarat";

export const endpoint = "/perkuliahan/data-tugas-akhir/daftar";

type AppFormValues = TugasAkhirFormValues;

export const appFormValues = {
   ...tugasAkhirFormDefaults,
} as AppFormValues;

export const transformPayload = (payload: AppFormValues) => {
   return transformTugasAkhir({ ...payload });
};

export interface ContentOptions {
   periode?: Periode[];
   dosen_pembimbing_ta?: DosenPembimbingTa[];
   slot_waktu?: SlotWaktu[];
}

export type ParamsTabsActive =
   | "detail"
   | "bimbingan"
   | "rekap-percakapan-bimbingan"
   | "syarat-ujian"
   | "jadwal-ujian"
   | "riwayat-nilai-ujian"
   | "nilai-akhir"
   | "pembimbing";

export const DETAIL_TABS_MENU = [
   {
      value: "detail",
      label: "Detail",
      icon: FileText,
   },
   {
      value: "pembimbing",
      label: "Pembimbing",
      icon: UserRoundCog,
   },
   {
      value: "bimbingan",
      label: "Bimbingan",
      icon: UserRoundCheck,
   },
   {
      value: "rekap-percakapan-bimbingan",
      label: "Rekap Percakapan Bimbingan",
      icon: MessageSquareText,
   },
   {
      value: "syarat-ujian",
      label: "Syarat Ujian",
      icon: ClipboardCheck,
   },
   {
      value: "jadwal-ujian",
      label: "Jadwal Ujian",
      icon: CalendarDays,
   },
   {
      value: "riwayat-nilai-ujian",
      label: "Riwayat Nilai Ujian",
      icon: History,
   },
   {
      value: "nilai-akhir",
      label: "Nilai Akhir",
      icon: NotebookTabs,
   },
];

/** Jadwal dan nilai hanya dikelola admin. */
export const TAB_OPERATOR: string[] = ["detail", "pembimbing", "bimbingan", "syarat-ujian"];

export interface CardActionsParams {
   isOperator: boolean;
   tabActive: ParamsTabsActive;
   handleSubmit: () => void;
   isPending: boolean;
   openForms: boolean;
   openDetail: boolean;
   setOpenForms: Dispatch<SetStateAction<boolean>>;
   setOpenDetail: Dispatch<SetStateAction<boolean>>;
   setDetailID: Dispatch<SetStateAction<string>>;
}

export type KomposisiPenilaian = KomposisiNilaiTugasAkhirFormValues & {
   id: number;
   unsur_nilai_tugas_akhir: UnsurNilaiTugasAkhirFormValues & { id: number };
};

export type AppFormsValues = JadwalUjianTaFormValues &
   DosenPembimbingTaFormValues &
   KonsultasiBimbinganTaFormValues & {
      file_lampiran: string;
      /** Status bimbingan saat form ubah dibuka. */
      sebelumnya: BimbinganDilihat;
      dosen_penguji: DosenPengujiTaFormValues[];
   } & {
      nilai_akhir: {
         id_jenis_aktivitas_mahasiswa: string;
         id_riwayat_pendidikan: string;
         id_tahun_kurikulum: string;
         id_program_studi: string;
         penguji: Array<
            KomposisiNilaiTugasAkhirFormValues & {
               unsur_nilai_tugas_akhir: UnsurNilaiTugasAkhirFormValues;
               dosen_penilai: Array<DosenPengujiTaFormValues & { nilai_dosen: NilaiDosenPengujiTaFormValues }>;
            }
         >;
         pembimbing: Array<
            KomposisiNilaiTugasAkhirFormValues & {
               unsur_nilai_tugas_akhir: UnsurNilaiTugasAkhirFormValues;
               dosen_penilai: Array<DosenPembimbingTaFormValues & { nilai_dosen: NilaiDosenPembimbingTaFormValues }>;
            }
         >;
      };
   };

export const appFormsValues = {
   ...dosenPembimbingTaFormDefaults,
   ...konsultasiBimbinganTaFormDefaults,
   ...jadwalUjianTaFormDefaults,
   file_lampiran: "",
   sebelumnya: { nilai: null, catatan: null, diperbarui: null },
   dosen_penguji: [],
   nilai_akhir: {
      id_jenis_aktivitas_mahasiswa: "",
      id_riwayat_pendidikan: "",
      id_tahun_kurikulum: "",
      id_program_studi: "",
      penguji: [],
      pembimbing: [],
   },
} as AppFormsValues;

export const transformPayloadSubmit = (tabActive: ParamsTabsActive, payload: AppFormsValues) => {
   switch (tabActive) {
      case "pembimbing":
         return transformDosenPembimbingTa({ ...payload });
      case "bimbingan":
         return transformKonsultasiBimbinganTa({ ...payload });
      case "jadwal-ujian":
         return {
            ...transformJadwalUjianTa({ ...payload }),
            dosen_penguji: payload?.dosen_penguji.map((item) => transformDosenPengujiTa({ ...item })) ?? [],
         };
      case "nilai-akhir":
         return { nilai_akhir: payload.nilai_akhir };
      default:
         return {};
   }
};

export interface DosenPenilai {
   id: number | string;
   nip?: string;
   nama?: string;
   jenis: JenisKomposisiNilaiTa;
   dosen_penilai: NilaiDosenPenilai[];
}

export interface NilaiDosenPenilai {
   id_komposisi_nilai_tugas_akhir: string;
   nilai?: number;
}

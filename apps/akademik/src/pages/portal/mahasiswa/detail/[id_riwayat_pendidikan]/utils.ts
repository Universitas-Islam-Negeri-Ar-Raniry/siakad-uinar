import type { Ayah } from "@/lib/types/ayah";
import type { Ibu } from "@/lib/types/ibu";
import type { IyaTidak } from "@/lib/types/iya_tidak";
import type { KelasKuliahFormValues } from "@/lib/types/kelas_kuliah";
import type { KelasKuliahJadwalFormValues } from "@/lib/types/kelas_kuliah_jadwal";
import type { LulusMatkul } from "@/lib/types/lulus_matkul";
import type { Mahasiswa } from "@/lib/types/mahasiswa";
import type { MatakuliahFormValues } from "@/lib/types/matakuliah";
import type { RiwayatPendidikan } from "@/lib/types/riwayat_pendidikan";
import type { SlotWaktuFormValues } from "@/lib/types/slot_waktu";
import type { StatusMkKurikulum } from "@/lib/types/status_mk_kurikulum";
import { statusSemesterFormDefaults, transformStatusSemester, type StatusSemesterFormValues } from "@/lib/types/status_semester";
import type { Wali } from "@/lib/types/wali";
import {
   Award,
   BarChart3,
   BookOpen,
   CalendarClock,
   CheckCircle,
   ClipboardEdit,
   ClipboardList,
   Edit3,
   FileBarChart,
   FileText,
   GraduationCap,
   MessageSquareText,
   RefreshCcw,
   RotateCcw,
   TrendingUp,
   User,
   UserX,
   Wallet,
   History,
   UserRound,
   Users,
   ShieldCheck,
} from "lucide-react";

export const endpoint = "/portal/mahasiswa";

export const tabMenus = [
   { value: "biodata", label: "Biodata", icon: User },
   { value: "status-semester", label: "Status Semester", icon: CalendarClock },
   { value: "kemajuan-belajar", label: "Kemajuan Belajar", icon: TrendingUp },
   {
      value: "pengisian-kartu-rencana-studi",
      label: "Pengisian Kartu Rencana Studi",
      icon: ClipboardEdit,
   },
   { value: "kartu-rencana-studi", label: "Kartu Rencana Studi", icon: ClipboardList },
   { value: "kartu-hasil-studi", label: "Kartu Hasil Studi", icon: FileBarChart },
   { value: "transkrip", label: "Transkrip", icon: FileText },
   { value: "transkrip-obe", label: "Transkrip OBE", icon: GraduationCap },
   { value: "finalisasi-mk", label: "Finalisasi MK", icon: CheckCircle },
   { value: "nilai-kuliah", label: "Nilai Kuliah", icon: BarChart3 },
   { value: "kuesioner", label: "Kuesioner", icon: MessageSquareText },
   { value: "riwayat-keuangan", label: "Riwayat Keuangan", icon: Wallet },
   { value: "berhenti-studi", label: "Berhenti Studi", icon: UserX },
   { value: "mk-mengulang", label: "MK Mengulang", icon: RotateCcw },
   { value: "nilai-konversi", label: "Nilai Konversi", icon: RefreshCcw },
   { value: "kurikulum-mahasiswa", label: "Kurikulum Mahasiswa", icon: BookOpen },
   { value: "sunting-krs", label: "Sunting KRS", icon: Edit3 },
   { value: "riwayat-pendaftaran", label: "Riwayat Pendaftaran", icon: History },
   { value: "wisuda", label: "Wisuda", icon: Award },
] as const;

export type TabMenuValue = (typeof tabMenus)[number]["value"];

export const tabKhususAdmin: TabMenuValue[] = ["finalisasi-mk", "sunting-krs"];

export const tabMenusBiodata = [
   {
      value: "informasi-umum",
      label: "Informasi Umum",
      icon: UserRound,
   },
   {
      value: "orang-tua",
      label: "Orang Tua",
      icon: Users,
   },
   {
      value: "wali",
      label: "Wali",
      icon: ShieldCheck,
   },
] as const;

export type TabMenuBiodataValue = (typeof tabMenusBiodata)[number]["value"];

export type DetailProps = {
   riwayat_pendidikan: RiwayatPendidikan & {
      status_semester: {
         status_mahasiswa: {
            nama: string;
         };
      };
      pembimbing_akademik: {
         nip: string;
         nama: string;
      };
   };
   mahasiswa: Mahasiswa;
   ayah: Ayah;
   ibu: Ibu;
   wali: Wali;
};

export type SebaranKelasPengisianKRS = {
   checked: boolean;
   id_kelas_kuliah: string;
   id_program_studi: string;
   kelas_kuliah: {
      nama: string;
      kapasitas: string;
      terisi: string;
      matakuliah_kurikulum: {
         semester: string;
         matakuliah: {
            kode: string;
            nama: string;
            sks: string;
         };
      };
      kelas_kuliah_jadwal: {
         tanggal: string;
         jam_mulai: string;
         jam_selesai: string;
      };
   };
};

type AppDefaultValues = StatusSemesterFormValues & {
   krs_detail: SebaranKelasPengisianKRS[];
   finalisasi_mk: {
      krs_detail: FinalisasiMKForms[];
      matakuliah_konversi: FinalisasiMKForms[];
   };
   sunting_krs: {
      id_riwayat_pendidikan: string;
      id_semester: string;
      kelas: SuntingKRSKelasKuliah[];
   };
};

export const defaultValues = {
   ...statusSemesterFormDefaults,
   krs_detail: [],
   finalisasi_mk: {
      krs_detail: [],
      matakuliah_konversi: [],
   },
   sunting_krs: {
      id_riwayat_pendidikan: "",
      id_semester: "",
      kelas: [],
   },
} as AppDefaultValues;

export const transformPayload = (currentTab: TabMenuValue, payload: AppDefaultValues) => {
   switch (currentTab) {
      case "status-semester":
         return transformStatusSemester({ ...payload });
      case "pengisian-kartu-rencana-studi":
         return { id_riwayat_pendidikan: String(payload.id_riwayat_pendidikan), krs_detail: payload.krs_detail ?? [] };
      case "sunting-krs":
         return { sunting_krs: payload.sunting_krs };
      case "finalisasi-mk":
         return { finalisasi_mk: payload.finalisasi_mk ?? [] };
      default:
         return {};
   }
};

export interface FinalisasiMKForms {
   id: number;
   is_lulus: LulusMatkul;
   nilai_angka: number;
   nilai_huruf: string;
   transkrip: IyaTidak;
   kelas_kuliah: {
      matakuliah: {
         kode: string;
         nama: string;
         sks: number;
         status: StatusMkKurikulum;
         semester: number;
      };
   };
   matakuliah_kurikulum?: {
      semester: number;
      status: StatusMkKurikulum;
      matakuliah: {
         kode: string;
         nama: string;
         sks: number;
      };
   };
   kode_mk_asal?: string;
   nama_mk_asal?: string;
   sks_mk_asal?: number;
   nilai_huruf_asal?: string;
   nilai_indeks?: number;
   nilai_bobot?: number;
}

export type SuntingKRSKelasKuliah = KelasKuliahFormValues & {
   id_kelas_kuliah: string;
   checked: boolean;
   matakuliah: MatakuliahFormValues;
   kelas_kuliah_jadwal: Array<
      KelasKuliahJadwalFormValues & {
         jam_mulai: SlotWaktuFormValues;
         jam_selesai: SlotWaktuFormValues;
      }
   >;
};

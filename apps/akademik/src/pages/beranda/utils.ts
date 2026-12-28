import type { Fakultas } from "@/lib/types/fakultas";
import type { ProgramStudi } from "@/lib/types/program_studi";
import type { TingkatPend } from "@/lib/types/tingkat_pend";
import { BookOpenCheck, LayoutDashboard, TriangleAlert, Trophy } from "lucide-react";

export const endpoint = "/beranda";

export const TABS_MENUS = [
   {
      label: "Ringkasan KTW",
      value: "ringkasan-ktw",
      icon: LayoutDashboard,
   },
   {
      label: "Deteksi Dini (At-Risk)",
      value: "deteksi-dini",
      icon: TriangleAlert,
   },
   {
      label: "Monitoring Skripsi/TA",
      value: "monitoring-skripsi",
      icon: BookOpenCheck,
   },
   {
      label: "Peringkat KTW Program Studi",
      value: "peringkat-ktw-program-studi",
      icon: Trophy,
   },
];

export interface FilterValues extends Record<string, string> {
   angkatan: string;
   jenjang: string;
   id_fakultas: string;
   id_program_studi: string;
}

export interface ContentOptions {
   angkatan: Record<string, string>[];
   fakultas: Fakultas[];
   program_studi: ProgramStudi[];
   tingkat_pend: TingkatPend[];
}

export type TingkatPendidikan = Record<string, TingkatPend>;

export type DetailRow = {
   angkatan: number;
   id_prodi: string;
   id_fakultas: string;
   total_riwayat_pendidikan: number;
   total_lulus: number;
   lulus_tepat_waktu: number;
   lulus_terlambat: number;
   cuti: number;
   non_aktif: number;
   rata_rata_masa_studi: number;
   id_jenjang_pend: string;
   lancar_sks: number;
   resiko_terlambat_lulus: number;
   total_mahasiswa_aktif: number;
   rata_rata_ipk_lulus_tepat_waktu: number;
   rata_rata_ipk_lulus_terlambat: number;
   total_mahasiswa: number;
   ktw_rate: number;
   is_above_target_ktw: boolean;
   target_ktw: number;
   diff_target_ktw: number;
   persentase_lulus_terlambat: number;
   persentase_lulus_tepat_waktu: number;
   nama_prodi: string;
   jenjang_prodi: string;
   nama_fakultas: string;
};

export interface DetailContent extends DetailRow {
   tren_kelulusan: DetailRow[];
}

export const semesterToYearText = (semester: number): string => {
   const years = Math.floor(semester / 2);
   const remainingSemester = semester % 2;

   if (remainingSemester === 0) {
      return String(years);
   }

   return String(years);
};

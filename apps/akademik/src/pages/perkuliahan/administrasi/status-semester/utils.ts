import type { Fakultas } from "@/lib/types/fakultas";
import type { Periode } from "@/lib/types/periode";
import type { ProgramStudi } from "@/lib/types/program_studi";
import type { RiwayatPendidikan } from "@/lib/types/riwayat_pendidikan";
import type { StatusMahasiswa } from "@/lib/types/status_mahasiswa";
import { CircleCheck, Coffee, GraduationCap, Clock3, CirclePause, BookOpenCheck, type LucideIcon } from "lucide-react";

export const statusSemesterIcon: Record<string, LucideIcon> = {
   A: CircleCheck,
   C: Coffee,
   M: GraduationCap,
   U: Clock3,
   N: CirclePause,
   G: BookOpenCheck,
};

export const endpoint = "/perkuliahan/administrasi/status-semester";

export interface ContentOptions {
   periode: Periode[];
   program_studi: ProgramStudi[];
   status_mahasiswa: StatusMahasiswa[];
}

export interface FilterParams {
   id_periode: string;
   periode_masuk: string;
   id_program_studi: string;
}

export interface DetailResponse {
   section: Array<RiwayatPendidikan & { _count: { _all: number } }>;
   daftar: {
      fakultas: Fakultas[];
      content: Record<
         string,
         {
            id_fakultas: string;
            id_prodi: string;
            nama_fakultas: string;
            nama_prodi: string;
            jenjang_prodi: string;
            id_semester: string;
            total_belum_status: string;
            total_aktif: string;
            total_non_aktif: string;
            total_cuti: string;
            total_double_degree: string;
            total_kampus_merdeka: string;
            total_krs_belum_diajukan: string;
            total_krs_belum_disetujui: string;
            total_sedang_skripsi: string;
            total_dropout: string;
            total_keluar: string;
            total_lulus: string;
         }
      >;
   };
}

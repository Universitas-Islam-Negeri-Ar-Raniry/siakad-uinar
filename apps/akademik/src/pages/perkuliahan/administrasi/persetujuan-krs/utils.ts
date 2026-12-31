import type { ProgramStudi } from "@/lib/types/program_studi";
import type { StatusKrs } from "@/lib/types/status_krs";
import type { Dispatch, SetStateAction } from "react";

export const endpoint = "/perkuliahan/administrasi/persetujuan-krs";

export const defaultParams = {
   search: "",
   id_prodi: "",
   angkatan: "",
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

export interface ContentOptions {
   program_studi?: ProgramStudi[];
   angkatan?: string[];
}

export interface RingkasanKrs {
   id: string;
   nim: string;
   nama_mahasiswa: string | null;
   jenjang_prodi: string;
   nama_prodi: string;
   angkatan: string;
   semester: number | null;
   status_mahasiswa: string | null;
   status: StatusKrs | null;
   catatan: string | null;
   update_at: string | null;
   jumlah_kelas: number;
   total_sks: number;
   batas_sks: number;
   /** Alasan KRS tidak bisa disetujui; null bila bisa. */
   alasan: string | null;
}

export interface KelasKrs {
   id: string;
   nama_kelas: string;
   kode: string;
   nama_matakuliah: string;
   sks: number;
   semester: number;
   jadwal: { tanggal: string; jam_mulai: string; jam_selesai: string; ruang: string | null } | null;
}

export interface DetailKrs extends RingkasanKrs {
   nama_periode: string;
   periode_aktif: boolean;
   sudah_bernilai: boolean;
   kelas: KelasKrs[];
}

export interface HasilSetujui {
   message: string;
   data: {
      disetujui: number;
      dilewati: Pick<RingkasanKrs, "id" | "nim" | "nama_mahasiswa" | "alasan">[];
   };
}

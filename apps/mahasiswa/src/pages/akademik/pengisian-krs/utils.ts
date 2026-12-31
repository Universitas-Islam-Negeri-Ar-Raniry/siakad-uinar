import { format } from "date-fns";
import { id } from "date-fns/locale";
import type { StatusKrs } from "@/lib/types/status_krs";
import type { StatusMkKurikulum } from "@/lib/types/status_mk_kurikulum";

export const endpoint = "/akademik/pengisian-krs";
export const endpointDaftarKelas = `${endpoint}/daftar-kelas`;

export interface JadwalKelas {
   tanggal: string | null;
   jam_mulai: string | null;
   jam_selesai: string | null;
   ruang: {
      kode: string;
      nama: string | null;
   } | null;
}

export interface Matakuliah {
   id?: number;
   kode: string;
   nama: string;
   sks: string;
}

export interface KelasTerambil {
   id: number;
   status: StatusKrs;
   id_kelas_kuliah: string;
   nama_kelas: string;
   matakuliah: Matakuliah;
   semester: string;
   jadwal: JadwalKelas | null;
}

export interface PengisianKrs {
   periode?: {
      id_periode: string;
      nama: string;
   } | null;
   status_semester?: {
      semester: string | null;
      id_status_mahasiswa: string;
      nama_status_mahasiswa: string | null;
   } | null;
   krs?: {
      id: number;
      status: StatusKrs | null;
      catatan: string | null;
   } | null;
   kelas?: KelasTerambil[];
   batas_sks?: number;
   total_sks?: number;
   sisa_sks?: number;
   bisa_diubah?: boolean;
   alasan?: string | null;
}

export interface KelasTersedia {
   id: string;
   nama_kelas: string;
   matakuliah: Matakuliah;
   semester: string;
   status_matakuliah: StatusMkKurikulum;
   kapasitas: number;
   terisi: number;
   sisa_kapasitas: number;
   jadwal: JadwalKelas | null;
   dosen: string[];
}

export const formatJadwal = (jadwal: JadwalKelas | null): string => {
   if (!jadwal?.tanggal) return "Belum terjadwal";

   const [tahun, bulan, tanggal] = jadwal.tanggal.split("-").map(Number);
   const hari = format(new Date(tahun, bulan - 1, tanggal), "EEEE", { locale: id });
   const jam = jadwal.jam_mulai && jadwal.jam_selesai ? `, ${jadwal.jam_mulai} - ${jadwal.jam_selesai}` : "";

   return `${hari}${jam}`;
};

export const formatRuang = (jadwal: JadwalKelas | null): string =>
   jadwal?.ruang ? [jadwal.ruang.kode, jadwal.ruang.nama].filter(Boolean).join(" - ") : "-";

/** Ambil pesan dari error API ({ message }) atau error lain. */
export const getErrorMessage = (error: unknown): string => {
   if (typeof error === "object" && error !== null && "message" in error && typeof error.message === "string") {
      return error.message;
   }

   return typeof error === "string" ? error : "Terjadi kesalahan. Silakan coba lagi.";
};

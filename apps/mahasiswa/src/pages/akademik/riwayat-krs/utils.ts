import type { StatusKrs } from "@/lib/types/status_krs";

export const endpoint = "/akademik/riwayat-krs";

export interface RiwayatKrsDetail {
   id: number;
   kelas_kuliah: {
      nama: string;
      matakuliah: {
         kode: string;
         nama: string;
         sks: string;
      };
      kelas_kuliah_jadwal: Array<{
         tanggal: string | null;
         jam_mulai: { waktu: string };
         jam_selesai: { waktu: string };
      }>;
      kelas_kuliah_dosen_pengajar: Array<{
         nip_dosen_pengajar: string | null;
         nama_dosen_pengajar: string | null;
      }>;
   };
}

export interface RiwayatKrs {
   id: number;
   id_periode: string;
   status: StatusKrs | null;
   periode: {
      nama: string;
   };
   krs_detail: RiwayatKrsDetail[];
}

export const hitungTotalSks = (details: RiwayatKrsDetail[]): number =>
   details.reduce((total, item) => total + Number(item.kelas_kuliah.matakuliah.sks || 0), 0);

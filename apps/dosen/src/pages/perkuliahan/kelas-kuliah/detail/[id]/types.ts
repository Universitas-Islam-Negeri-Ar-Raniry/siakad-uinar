import type { Matakuliah, Pengajar, Pertemuan, Waktu } from "@/lib/jadwal";

export interface Peserta {
   id: string;
   nim: string;
   nama: string | null;
   program_studi: string;
   angkatan: number;
   status_krs: "DRAFT" | "PENGAJUAN" | "DISETUJUI" | null;
   presensi: { hadir: number; total: number };
   nilai: {
      /** Nilai tiap komponen menurut id komposisinya. */
      rincian: Record<string, number>;
      angka: number | null;
      huruf: string | null;
      lulus: boolean | null;
   };
}

export interface KomposisiNilai {
   id: string;
   nama: string;
   bobot: number;
}

export interface PertemuanKelas extends Pertemuan {
   rencana_materi: string | null;
   realisasi_materi: string | null;
   hadir: number;
   /** Status kehadiran menurut NIM. */
   presensi: Record<string, string | null>;
}

export interface Dosen extends Pengajar {
   id: string;
   nip_dosen_pengajar: string | null;
   jadwal: Waktu | null;
   /** Cakupan sesi yang diajar, misalnya "1-7, 9". */
   sesi: string | null;
}

export interface Kelas {
   nama: string;
   kapasitas: number;
   jumlah_pertemuan: number;
   tanggal_mulai: string | null;
   tanggal_selesai: string | null;
   periode: string;
   matakuliah: Matakuliah;
   program_studi: string;
   semester: number;
   tahun_kurikulum: number;
   sistem_kuliah: string;
   mode_kelas: string | null;
   lingkup_kelas: string | null;
   mbkm: boolean;
   kontrak_kuliah: { isi_kontrak: string | null; dokumen: string | null } | null;
   nilai_dikunci: boolean;
   komposisi_nilai: KomposisiNilai[];
   rps: { tujuan: string; materi: string | null; dokumen: string | null } | null;
   kuesioner: {
      pilihan: Array<{ id: string; jawaban: string; nilai: number }>;
      kategori: Array<{ nama: string; pertanyaan: Array<{ id: string; pertanyaan: string }> }>;
   };
   metode_pengajaran: Array<string | null>;
   jadwal: (Waktu & { jenis_pertemuan: string; jumlah_pertemuan: number }) | null;
   sebaran_program_studi: Array<{ fakultas: string; program_studi: string[] }>;
   dosen: Dosen[];
   peserta: Peserta[];
   pertemuan: PertemuanKelas[];
}

import type { Jenjang, ProdiPublik } from "./prodi";

export type StatusPeriode = "buka" | "akan_dibuka" | "tutup";

export interface ProgramPeriodePublik {
   id: string;
   jenis_program: string;
   tarif_formulir: number | null;
   prodi: Pick<ProdiPublik, "id" | "nama" | "jenjang">[];
}

/**
 * Jadwal satu tahapan seleksi pada periode (satu jadwal per tahapan); tanggal "YYYY-MM-DD", jam "HH:MM",
 * `ruang` null bila seleksi tidak memakai ruangan.
 */
export interface JadwalSeleksi {
   id: string;
   urutan: number;
   nama: string;
   tanggal_mulai: string;
   tanggal_selesai: string;
   jam_mulai: string;
   jam_selesai: string;
   ruang: string | null;
   jenis_program: string;
}

export interface PeriodePendaftaranPublik {
   id: string;
   /** Kode periode akademik, mis. "20271". */
   id_periode: string;
   jalur: { id: number; nama: string; keterangan: string | null };
   gelombang: string;
   sistem_kuliah: string;
   jenjang: Jenjang;
   status: "aktif" | "nonaktif";
   /** Semua tanggal berformat "YYYY-MM-DD". */
   tanggal_mulai: string;
   tanggal_berakhir: string;
   tanggal_akhir_finalisasi: string;
   tanggal_awal_daftar_ulang: string;
   tanggal_akhir_daftar_ulang: string;
   buka_kip_kuliah: boolean;
   buka_beasiswa: boolean;
   /** Periode khusus peserta lulus nasional yang mengklaim data; tidak dibuka untuk pendaftaran biasa. */
   khusus_klaim: boolean;
   program: ProgramPeriodePublik[];
   syarat: string[];
   jadwal_seleksi?: JadwalSeleksi[];
}

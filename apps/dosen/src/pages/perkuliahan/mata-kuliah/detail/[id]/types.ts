export interface Dosen {
   nip: string | null;
   nama: string | null;
}

export interface Cpl {
   id: string;
   kode: string;
   deskripsi: string;
   deskripsi_en: string | null;
}

export interface Cpmk {
   id: string;
   kode: string;
   deskripsi: string;
   deskripsi_en: string | null;
}

export interface Rps {
   tanggal_penyusunan: string;
   deskripsi: string;
   deskripsi_en: string | null;
   tujuan: string;
   materi: string | null;
   pustaka_utama: string | null;
   pustaka_pendukung: string | null;
   media_perangkat_lunak: string | null;
   media_perangkat_keras: string | null;
}

export interface RencanaPembelajaran {
   id: string;
   sesi: number;
   jenis_pertemuan: string;
   materi: string;
   materi_en: string | null;
   indikator_penilaian: string | null;
   kriteria_penilaian: string | null;
   metode_pembelajaran_luring: string | null;
   metode_pembelajaran_daring: string | null;
   cpmk: Array<Pick<Cpmk, "id" | "kode" | "deskripsi">>;
}

export interface RencanaEvaluasi {
   id: string;
   unsur_nilai: string;
   metode: string | null;
   jenis: string | null;
   bobot: number;
   syarat_lulus: string | null;
}

/** Bobot evaluasi yang dijumlahkan per basis (jenis evaluasi PDDikti) dan metodenya. */
export interface PelaporanEvaluasi {
   basis: string | null;
   komponen: Array<{ nama: string | null; bobot: number }>;
}

export interface MataKuliah {
   kode: string;
   nama: string;
   nama_en: string | null;
   sks: number;
   sks_tatap_muka: number;
   sks_praktek: number;
   sks_praktek_lapangan: number;
   sks_simulasi: number;
   jenis: string | null;
   kelompok: string | null;
   program_studi: string;
   tahun_kurikulum: number;
   merupakan_mku: boolean;
   ada_sap: boolean;
   ada_silabus: boolean;
   ada_bahan_ajar: boolean;
   ada_diktat: boolean;
   koordinator: Dosen | null;
   pengembang_rps: Dosen[];
   /** Semua dosen yang mengajar mata kuliah ini pada periode terpilih. */
   pengajar: Dosen[];
   /** Periode untuk pengajar, RPS, rencana pembelajaran, dan rencana evaluasi. */
   periode: string;
   cpl: Cpl[];
   cpmk: Cpmk[];
   rps: Rps | null;
   rencana_pembelajaran: RencanaPembelajaran[];
   rencana_evaluasi: RencanaEvaluasi[];
   pelaporan_evaluasi: PelaporanEvaluasi[];
}

export type TabProps = { matakuliah: MataKuliah };

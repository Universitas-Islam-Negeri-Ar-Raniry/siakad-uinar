import type { JadwalSeleksi } from "@/lib/types/periode";

export type IyaTidak = "IYA" | "TIDAK";
export interface Opsi<T = number> {
   id: T;
   nama: string;
}

export interface Wilayah {
   id: string;
   nama: string;
   wilayah: { nama: string; wilayah: { nama: string } | null } | null;
}

export interface FormOptions {
   agama: Opsi[];
   negara: Opsi<string>[];
   jenis_tinggal: Opsi[];
   alat_transportasi: Opsi[];
   jas_almamater: (Opsi & { kode: string })[];
   suku: Opsi[];
   kebutuhan_khusus: Opsi[];
   jenjang_pend: Opsi[];
   pekerjaan: Opsi[];
   penghasilan: Opsi[];
}

export interface PeriodePortal {
   id: string;
   status: "AKTIF" | "TIDAK_AKTIF";
   tanggal_mulai: string;
   tanggal_berakhir: string;
   tanggal_akhir_finalisasi: string;
   gelombang: { nama: string };
   jalur_pendaftaran: { id: number; nama: string };
   sistem_kuliah: { nama: string };
   tingkat_pend: { jenjang: string };
}

export interface PendaftaranRingkas {
   id: string;
   kode_pendaftar: string;
   nama_mahasiswa: string;
   tanggal_daftar: string;
   aktif: IyaTidak;
   finalisasi_data: IyaTidak;
   status_bayar_formulir: IyaTidak;
   jalur: "MANDIRI" | "NASIONAL";
   jumlah_pilihan_wajib: number;
   ada_tagihan_formulir: boolean;
   kelengkapan: {
      ayah: boolean;
      ibu: boolean;
      pendidikan: boolean;
      jumlah_pilihan: number;
      berkas_wajib: number;
      berkas_terisi: number;
      foto: boolean;
      bayar_formulir: boolean;
   };
   periode_pendaftaran: PeriodePortal;
   jenis_program_periode_pendaftaran: { jenis_program: { nama: string } };
}

export interface Biodata {
   id: string;
   kode_pendaftar: string;
   nama_mahasiswa: string;
   jenis_kelamin: "L" | "P";
   tempat_lahir: string;
   tanggal_lahir: string;
   id_agama: number;
   nik: string;
   nisn: string;
   npwp: string | null;
   nomor_kk: string;
   id_negara: string;
   jalan: string;
   dusun: string;
   rt: string | null;
   rw: string | null;
   kelurahan: string | null;
   kode_pos: number;
   id_wilayah: string;
   wilayah: Wilayah | null;
   id_jenis_tinggal: number;
   id_alat_transportasi: number;
   telepon: string | null;
   handphone: string | null;
   email: string;
   penerima_kps: IyaTidak | null;
   nomor_kps: string | null;
   id_suku: number | null;
   berat_badan: number | null;
   tinggi_badan: number | null;
   golongan_darah: string | null;
   id_jas_almamater: number;
   kebutuhan_khusus: IyaTidak;
   kebutuhan_khusus_pendaftar: { kebutuhan_khusus: Opsi }[];
   agama?: Opsi | null;
   negara?: Opsi<string> | null;
   jenis_tinggal?: Opsi | null;
   alat_transportasi?: Opsi | null;
   jas_almamater?: (Opsi & { kode: string }) | null;
   suku?: Opsi | null;
   finalisasi_data: IyaTidak;
   jenis_program_periode_pendaftaran: { jenis_program: { nama: string } };
}

export interface OrangTua {
   nik: string | null;
   nama: string;
   tanggal_lahir: string | null;
   id_pendidikan: number | null;
   id_pekerjaan: number | null;
   id_penghasilan: number | null;
   id_kebutuhan_khusus?: number | null;
   jenjang_pend?: Opsi | null;
   pekerjaan?: Opsi | null;
   penghasilan?: Opsi | null;
   kebutuhan_khusus?: Opsi | null;
}

export interface Pendidikan {
   id_jenjang_pend: number;
   id_wilayah: string;
   wilayah: Wilayah | null;
   id_jenis_institusi: string;
   nisn: string;
   tahun_lulus: number;
   id_sekolah: string | null;
   sekolah: { id: string; npsn: string | null; nama: string } | null;
   nama_jurusan: string | null;
   nilai_un: string | null;
   id_all_pt: string | null;
   all_pt: { id: string; kode: string | null; nama: string } | null;
   id_all_prodi: string | null;
   jenjang_pend?: Opsi | null;
   jenis_institusi?: Opsi<string> | null;
   all_prodi?: {
      id_prodi: string;
      kode_program_studi: string | null;
      nama_program_studi: string | null;
      nama_jenjang_pendidikan: string | null;
   } | null;
   nim: string | null;
   ipk: number | null;
   sks: number | null;
}

export interface ProdiPilihan {
   id: string;
   nama: string;
   tingkat_pend: { jenjang: string };
}

export interface Pilihan {
   id: string;
   pilihan_ke: number;
   id_program_studi: string;
   program_studi: ProdiPilihan;
}

export interface PasFoto {
   ada: boolean;
   mime_type: string | null;
   diperbarui: string | null;
   status_verifikasi: StatusVerifikasiBerkas | null;
   catatan_verifikasi: string | null;
}

export type HasilKelulusan =
   | { diumumkan: false }
   | { diumumkan: true; diterima: false }
   | { diumumkan: true; diterima: true; prodi: string; jenis_program: string };

export type StatusDaftarUlang = "BELUM" | "MENUNGGU_PEMBAYARAN" | "LUNAS" | "DIBATALKAN";

/** Bagian daftar ulang; `null` sebelum pengumuman atau bila tidak diterima. */
export interface DaftarUlang {
   fase: "BELUM_DIBUKA" | "DIBUKA" | "BERAKHIR";
   tanggal_awal: string;
   tanggal_akhir: string;
   status: StatusDaftarUlang;
   nim: string | null;
   dikonfirmasi_pada: string | null;
   lunas_pada: string | null;
   /** Terisi hanya saat fase DIBUKA, status BELUM, dan konfirmasi akan ditolak server. */
   alasan_tolak: string | null;
}

export interface PertanyaanKuesioner {
   id: string;
   kode: string;
   pertanyaan: string;
   jenis: "jawaban_tunggal" | "jawaban_ganda" | "pertanyaan_terbuka";
   wajib: boolean;
   pilihan: { id: string; kode: string; nama: string }[];
}

export interface JawabanKuesioner {
   id_kuesioner_pmb: string;
   id_pilihan?: string[];
   teks?: string | null;
}

export interface KuesionerDaftarUlang {
   pertanyaan: PertanyaanKuesioner[];
   jawaban: JawabanKuesioner[];
}

export type StatusTagihanFormulir = "BELUM" | "LUNAS" | "KEDALUWARSA";

export interface TagihanFormulir {
   nominal: number;
   batas_bayar: string;
   nomor_tagihan: string | null;
   status: StatusTagihanFormulir;
}

export interface DetailPendaftaran {
   pendaftar: Biodata;
   periode: PeriodePortal;
   keluarga: { ayah: OrangTua | null; ibu: OrangTua | null; wali: OrangTua | null };
   pendidikan: Pendidikan | null;
   pilihan: Pilihan[];
   prodi_tersedia: ProdiPilihan[];
   jumlah_pilihan: number;
   jumlah_pilihan_wajib: number;
   kelengkapan: { ayah: boolean; ibu: boolean; pendidikan: boolean; jumlah_pilihan: number; berkas_wajib: number; berkas_terisi: number; foto: boolean; bayar_formulir: boolean };
   foto: PasFoto | null;
   kartu: { tersedia: boolean; alasan: string | null };
   /** Kosong (`diumumkan: false`) sampai hari pengumuman dan kelulusan jenis program ditetapkan. */
   kelulusan: HasilKelulusan;
   daftar_ulang?: DaftarUlang | null;
   jalur: "MANDIRI" | "NASIONAL";
   tagihan_formulir: TagihanFormulir | null;
   status_bayar_formulir: IyaTidak;
   prefill_ibu: { nama: string } | null;
   terkunci: string | null;
   /** Berkas tidak valid + berkas wajib yang belum ada setelah finalisasi; `batas` = batas perbaikan periode. */
   perbaikan_berkas?: { jumlah: number; foto_perlu: boolean; batas: string | null };
   tahapan_seleksi: TahapanSeleksi[];
}

/** Tahapan seleksi periode pendaftar; `jadwal` null bila panitia belum menjadwalkannya. */
export interface TahapanSeleksi {
   id: string;
   urutan: number;
   nama: string;
   jadwal: JadwalSeleksi | null;
}

export interface PendidikanFormOptions {
   tingkat_pend: { id: string; jenjang: string; keterangan: string | null };
   jenjang_pend: Opsi[];
   jenis_institusi: { id: string; nama: string; id_jenjang_pend: number }[];
}

export type StatusVerifikasiBerkas = "MENUNGGU" | "VALID" | "TIDAK_VALID";

export interface BerkasSyarat {
   id: string;
   wajib: IyaTidak;
   status_tampil: StatusVerifikasiBerkas | "BELUM_DIUNGGAH" | null;
   /** Boleh diunggah ulang dalam masa perbaikan setelah finalisasi. */
   boleh_perbaiki: boolean;
   syarat_seleksi: { kode: string; nama: string; tipe_syarat: "upload_berkas" | "link"; link_file_template: string | null };
   berkas: {
      nama_berkas: string | null;
      mime_type: string | null;
      link: string | null;
      diperbarui: string | null;
      status_verifikasi: StatusVerifikasiBerkas;
      catatan_verifikasi: string | null;
   } | null;
}

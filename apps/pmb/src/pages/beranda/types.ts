import type { Antrian, Tahap } from "./utils";

/** Bentuk respons `GET /dashboard/<tab>` untuk tab fase pertama; sama dengan keluaran `services/pmb/modules/dashboard/tab`. */
export type Item = { label: string; jumlah: number };
export type Persen = number | null;

export type Jadwal = { kode: string; label: string; tanggal: string };

export type LangkahProses = { kode: string; label: string; jumlah: number; persen_total: Persen; berhenti: number };

export type StatistikData = {
   lingkup: { id_periode: number; label: string };
   berjalan: { id_periode_pendaftaran: string; label: string; tahap: Tahap; jadwal: Jadwal[] } | null;
   antrian: Antrian;
   proses: {
      utama: { label: string; langkah: LangkahProses[] };
      pembanding: { id_periode: number; label: string; langkah: LangkahProses[] } | null;
   };
   sumber: Item[];
   jalur: Item[];
   jenis_pendaftaran: Item[];
   sistem_kuliah: Item[];
   jenis_kelamin: Item[];
   jenis_pendidikan: Item[];
   tahun_lulus: Item[];
   pendidikan_asal: Item[];
   prodi_asal: Item[];
   pt_asal: Item[];
};

export type SeriTren = "daftar" | "aktif" | "finalisasi" | "lulus" | "daftar_ulang";

export type StatistikTrenData = {
   lingkup: { id_periode: number; label: string };
   frekuensi: "harian" | "mingguan" | "bulanan";
   perhitungan: "jumlah" | "kumulatif";
   titik: ({ ember: string; label: string } & Record<SeriTren, number>)[];
};

export type AngkaProdi = { peminat: number; pendaftar: number; lulus: number; daftar_ulang: number; mahasiswa: number };
/** Satu baris per prodi; peminat/pendaftar dari pilihan prodi pertama, lulus di prodi mana pun. */
export type ProdiInfo = AngkaProdi & { id: string; nama: string; id_fakultas: string; fakultas: string; mahasiswa_lalu: number };

export type InfoGrafikData = { pembanding: { id_periode: number; label: string }; prodi: ProdiInfo[]; tanpa_pilihan: AngkaProdi };

export type JenisAsal = "provinsi" | "kab_kota" | "sekolah";
export type InfoGrafikAsalData = {
   asal: { id_prodi: string; items: Item[] }[];
   opsi_provinsi: { id: string; nama: string }[];
   opsi_kab_kota: { id: string; nama: string }[];
};

export type FunnelBulananData = {
   bulan: { bulan: string; pendaftar: number; finalisasi: Persen; terverifikasi: Persen; diterima: Persen; lunas: Persen }[];
};

export type MahasiswaData = {
   total: number;
   perempuan: number;
   rata_usia: number | null;
   kebutuhan_khusus: number;
   per_fakultas: Item[];
   nim_terbaru: { nim: string; nama: string; prodi: string }[];
};

/** `id` kosong = baris gabungan "Lainnya" (tidak bisa dipilih). */
export type ItemWilayah = Item & { id: string };

export type WilayahData = {
   provinsi: ItemWilayah[];
   kabupaten: { provinsi: string; items: (Item & { id: string })[] } | null;
};

export type SekolahData = {
   jumlah_sekolah: number;
   jenis_sekolah: Item[];
   lulus_tahun_ini: Persen;
   rata_nilai: number | null;
   top_sekolah: { nama: string; kab_kota: string | null; pendaftar: number; diterima: number }[];
   jurusan: Item[];
};

export type PerguruanTinggiData = {
   total: number;
   jumlah_pt: number;
   rata_ipk: number | null;
   persen_alumni: Persen;
   top_pt: Item[];
   sebaran_ipk: Item[];
};

export type SeleksiData = {
   terjadwal: number;
   hadir: number;
   sudah_dinilai: number;
   diterima: number;
   per_jenis: { jenis: string; hadir: number; rata: number | null; min: number | null; maks: number | null }[];
   sebaran_nilai: Item[];
};

export type JenisPertanyaan = "jawaban_tunggal" | "jawaban_ganda" | "pertanyaan_terbuka";

export type KuesionerData = {
   responden: number;
   pertanyaan: {
      id: string;
      pertanyaan: string;
      jenis: JenisPertanyaan;
      pilihan: Item[];
      /** Paling banyak 20 teks terbaru; jumlah keseluruhan ada di `jumlah_teks`. */
      jawaban_teks: string[];
      jumlah_teks: number;
   }[];
};

export type OrangTuaData = {
   jenis: "ayah" | "ibu" | "wali";
   terisi: number;
   pendidikan: Item[];
   pekerjaan: Item[];
   penghasilan: Item[];
};

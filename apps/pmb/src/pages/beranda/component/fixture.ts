import type {
   FunnelBulananData,
   InfoGrafikAsalData,
   InfoGrafikData,
   KuesionerData,
   MahasiswaData,
   OrangTuaData,
   PerguruanTinggiData,
   SekolahData,
   SeleksiData,
   StatistikData,
   StatistikTrenData,
   WilayahData,
} from "../types";
import { LANGKAH_TAHAP } from "../utils";

const ITEM = (label: string, jumlah: number) => ({ label, jumlah });

const PROSES = (peminat: number) =>
   [1, 0.9, 0.8, 0.7, 0.55, 0.4, 0.3, 0.25].map((rasio, i, semua) => ({
      kode: `proses-${i}`,
      label: `Langkah proses ${i + 1}`,
      jumlah: Math.round(peminat * rasio),
      persen_total: Math.round(rasio * 1000) / 10,
      berhenti: i === 0 ? 0 : Math.round(peminat * (semua[i - 1] - rasio)),
   }));

/** Data contoh hanya untuk `npx boneyard-js build` agar skeleton tiap tab bisa ditangkap tanpa data asli. */
export const FIXTURE_STATISTIK: StatistikData = {
   lingkup: { id_periode: 20261, label: "2026/2027 Ganjil" },
   berjalan: {
      id_periode_pendaftaran: "fixture",
      label: "Gelombang 1 · Jalur Reguler",
      tahap: { kode: "PERBAIKAN_BERKAS", label: LANGKAH_TAHAP[2], batas: "2026-12-19", sisa_hari: 5 },
      jadwal: [
         { kode: "tanggal_mulai", label: "Pendaftaran dibuka", tanggal: "2026-12-01" },
         { kode: "tanggal_berakhir", label: "Pendaftaran ditutup", tanggal: "2026-12-10" },
         { kode: "tanggal_akhir_finalisasi", label: "Batas finalisasi data", tanggal: "2026-12-12" },
         { kode: "tanggal_pengumuman", label: "Pengumuman kelulusan", tanggal: "2026-12-24" },
         { kode: "tanggal_akhir_daftar_ulang", label: "Daftar ulang ditutup", tanggal: "2027-01-05" },
      ],
   },
   antrian: { perlu_verifikasi: 42, menunggu_perbaikan: 17, foto_menunggu: 15, daftar_ulang_belum_lunas: 3 },
   proses: {
      utama: { label: "2026/2027 Ganjil", langkah: PROSES(1240) },
      pembanding: { id_periode: 20251, label: "2025/2026 Ganjil", langkah: PROSES(1100) },
   },
   sumber: [ITEM("Portal PMB", 900), ITEM("Didaftarkan Admin PMB", 300), ITEM("Import Excel", 40), ITEM("Sumber Lainnya", 0)],
   jalur: [ITEM("Reguler", 595), ITEM("SSE", 372), ITEM("Portofolio", 174), ITEM("Prestasi", 99)],
   jenis_pendaftaran: [ITEM("Mandiri", 700), ITEM("Prestasi", 540)],
   sistem_kuliah: [ITEM("Reguler", 900), ITEM("Karyawan", 340)],
   jenis_kelamin: [ITEM("Perempuan", 769), ITEM("Laki-laki", 471)],
   jenis_pendidikan: [ITEM("SMA", 600), ITEM("MA", 400), ITEM("SMK", 200), ITEM("Lainnya", 40)],
   tahun_lulus: [ITEM("2026", 900), ITEM("2025", 200), ITEM("2024", 80), ITEM("Tidak diisi", 60)],
   pendidikan_asal: [ITEM("SMA/MA", 1000), ITEM("D3", 90), ITEM("S1", 90), ITEM("Tidak diisi", 60)],
   prodi_asal: [ITEM("S1 - Pendidikan Agama Islam", 40), ITEM("S1 - Hukum Keluarga", 30), ITEM("Lainnya", 20)],
   pt_asal: [ITEM("Universitas Contoh", 40), ITEM("Institut Contoh", 30), ITEM("Lainnya", 20)],
};

export const FIXTURE_STATISTIK_TREN: StatistikTrenData = {
   lingkup: { id_periode: 20261, label: "2026/2027 Ganjil" },
   frekuensi: "bulanan",
   perhitungan: "jumlah",
   titik: Array.from({ length: 8 }, (_, i) => ({
      ember: `2026-${String(i + 1).padStart(2, "0")}`,
      label: `Bulan ${i + 1}`,
      daftar: 200 - i * 10,
      aktif: 180 - i * 10,
      finalisasi: 120 - i * 8,
      lulus: 60 - i * 4,
      daftar_ulang: 30 - i * 2,
   })),
};

const PRODI_FIXTURE: [string, string, string, string, number, number, number, number, number, number][] = [
   [
      "00000000-0000-0000-0000-000000000001",
      "S1 Pendidikan Agama Islam",
      "10000000-0000-0000-0000-000000000001",
      "Fakultas Tarbiyah dan Keguruan",
      214,
      186,
      120,
      104,
      98,
      110,
   ],
   [
      "00000000-0000-0000-0000-000000000002",
      "S1 Pendidikan Bahasa Arab",
      "10000000-0000-0000-0000-000000000001",
      "Fakultas Tarbiyah dan Keguruan",
      160,
      138,
      90,
      80,
      75,
      82,
   ],
   [
      "00000000-0000-0000-0000-000000000003",
      "S1 Pendidikan Matematika",
      "10000000-0000-0000-0000-000000000001",
      "Fakultas Tarbiyah dan Keguruan",
      141,
      122,
      81,
      70,
      66,
      90,
   ],
   [
      "00000000-0000-0000-0000-000000000004",
      "S1 Hukum Keluarga",
      "10000000-0000-0000-0000-000000000002",
      "Fakultas Syariah dan Hukum",
      125,
      108,
      70,
      62,
      58,
      64,
   ],
   [
      "00000000-0000-0000-0000-000000000005",
      "S1 Ekonomi Syariah",
      "10000000-0000-0000-0000-000000000002",
      "Fakultas Syariah dan Hukum",
      104,
      91,
      60,
      52,
      50,
      0,
   ],
   [
      "00000000-0000-0000-0000-000000000006",
      "S1 Hukum Tata Negara",
      "10000000-0000-0000-0000-000000000002",
      "Fakultas Syariah dan Hukum",
      88,
      76,
      49,
      44,
      40,
      55,
   ],
];

export const FIXTURE_INFO_GRAFIK: InfoGrafikData = {
   pembanding: { id_periode: 20252, label: "2025/2026 Genap" },
   prodi: PRODI_FIXTURE.map(([id, nama, id_fakultas, fakultas, peminat, pendaftar, lulus, daftar_ulang, mahasiswa, mahasiswa_lalu]) => ({
      id,
      nama,
      id_fakultas,
      fakultas,
      peminat,
      pendaftar,
      lulus,
      daftar_ulang,
      mahasiswa,
      mahasiswa_lalu,
   })),
   tanpa_pilihan: { peminat: 12, pendaftar: 0, lulus: 0, daftar_ulang: 0, mahasiswa: 0 },
};

export const FIXTURE_INFO_GRAFIK_ASAL: InfoGrafikAsalData = {
   asal: PRODI_FIXTURE.map(([id]) => ({
      id_prodi: id,
      items: [
         { label: "KOTA BANDA ACEH", jumlah: 30 },
         { label: "ACEH BESAR", jumlah: 21 },
         { label: "PIDIE", jumlah: 12 },
      ],
   })),
   opsi_provinsi: [],
   opsi_kab_kota: [],
};

export const FIXTURE_FUNNEL_BULANAN: FunnelBulananData = {
   bulan: ["2026-07", "2026-08", "2026-09", "2026-10", "2026-11", "2026-12"].map((bulan, i) => ({
      bulan,
      pendaftar: 96 + i * 50,
      finalisasi: 80 - i,
      terverifikasi: 62 - i,
      diterima: 50 - i,
      lunas: 30 - i,
   })),
};

export const FIXTURE_MAHASISWA: MahasiswaData = {
   total: 366,
   perempuan: 231,
   rata_usia: 18.4,
   kebutuhan_khusus: 3,
   per_fakultas: [ITEM("Fakultas Tarbiyah", 140), ITEM("Fakultas Syariah", 96), ITEM("Fakultas Ekonomi", 74), ITEM("Fakultas Sains", 56)],
   nim_terbaru: Array.from({ length: 5 }, (_, i) => ({
      nim: `2026010${100 + i}`,
      nama: `Mahasiswa contoh ${i + 1}`,
      prodi: "Pendidikan Agama Islam",
   })),
};

export const FIXTURE_WILAYAH: WilayahData = {
   provinsi: [
      { id: "p1", label: "Aceh", jumlah: 820 },
      { id: "p2", label: "Sumatera Utara", jumlah: 160 },
      { id: "p3", label: "Sumatera Barat", jumlah: 90 },
      { id: "", label: "Lainnya", jumlah: 170 },
   ],
   kabupaten: {
      provinsi: "Aceh",
      items: ["Aceh Barat", "Nagan Raya", "Aceh Besar", "Banda Aceh", "Aceh Jaya", "Pidie"].map((label, i) => ({
         id: `k${i}`,
         label,
         jumlah: 300 - i * 50,
      })),
   },
};

export const FIXTURE_SEKOLAH: SekolahData = {
   jumlah_sekolah: 214,
   jenis_sekolah: [ITEM("SMA", 520), ITEM("MA", 480), ITEM("SMK", 190), ITEM("Lainnya", 50)],
   lulus_tahun_ini: 78.4,
   rata_nilai: 82.5,
   top_sekolah: Array.from({ length: 5 }, (_, i) => ({
      nama: `Sekolah contoh ${i + 1}`,
      kab_kota: "Aceh Barat",
      pendaftar: 60 - i * 8,
      diterima: 30 - i * 4,
   })),
   jurusan: [ITEM("IPA", 480), ITEM("IPS", 360), ITEM("Agama", 220)],
};

export const FIXTURE_PERGURUAN_TINGGI: PerguruanTinggiData = {
   total: 120,
   jumlah_pt: 18,
   rata_ipk: 3.45,
   persen_alumni: 42.5,
   top_pt: [ITEM("UIN Ar-Raniry", 51), ITEM("USK", 30), ITEM("UTU", 22), ITEM("Lainnya", 17)],
   sebaran_ipk: [ITEM("<3,00", 8), ITEM("3,00–3,24", 20), ITEM("3,25–3,49", 40), ITEM("3,50–3,74", 36), ITEM("≥3,75", 16)],
};

export const FIXTURE_SELEKSI: SeleksiData = {
   terjadwal: 420,
   hadir: 380,
   sudah_dinilai: 350,
   diterima: 210,
   per_jenis: [
      { jenis: "Tes tulis", hadir: 380, rata: 72.4, min: 35, maks: 98 },
      { jenis: "Wawancara", hadir: 360, rata: 78.1, min: 50, maks: 100 },
   ],
   sebaran_nilai: [ITEM("<50", 12), ITEM("50–60", 40), ITEM("60–70", 90), ITEM("70–80", 120), ITEM("80–90", 70), ITEM("≥90", 18)],
};

export const FIXTURE_KUESIONER: KuesionerData = {
   responden: 380,
   pertanyaan: [
      {
         id: "k1",
         pertanyaan: "Dari mana Anda mengetahui UIN Ar-Raniry?",
         jenis: "jawaban_tunggal",
         pilihan: [ITEM("Media sosial", 190), ITEM("Teman atau keluarga", 120), ITEM("Sekolah", 70)],
         jawaban_teks: [],
         jumlah_teks: 0,
      },
      {
         id: "k2",
         pertanyaan: "Apa harapan Anda setelah kuliah?",
         jenis: "pertanyaan_terbuka",
         pilihan: [],
         jawaban_teks: ["Ingin menjadi guru yang bermanfaat", "Mendapat beasiswa dan lulus tepat waktu", "Membanggakan orang tua"],
         jumlah_teks: 3,
      },
   ],
};

export const FIXTURE_ORANG_TUA: OrangTuaData = {
   jenis: "ayah",
   terisi: 400,
   pendidikan: [ITEM("SD", 60), ITEM("SMP", 90), ITEM("SMA", 160), ITEM("S1", 90)],
   pekerjaan: [ITEM("Petani", 140), ITEM("Wiraswasta", 110), ITEM("PNS", 80), ITEM("Lainnya", 70)],
   penghasilan: [ITEM("< 1 juta", 120), ITEM("1–3 juta", 180), ITEM("> 3 juta", 100)],
};

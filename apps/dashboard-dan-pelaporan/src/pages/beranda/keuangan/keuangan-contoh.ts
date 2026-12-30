import type { DetailKeuangan } from "./utils";

const JUTA = 1_000_000;

const PMB: [string, number, number][] = [
   ["Formulir Jalur Mandiri", 132, 140],
   ["Formulir UM-PTKIN", 118, 130],
   ["Formulir Pascasarjana", 64, 80],
   ["Formulir PPG", 45, 60],
   ["Formulir RPL", 21, 40],
   ["Ujian Susulan", 12, 20],
   ["Formulir Internasional", 8, 20],
];

/** Program studi, pendapatan, piutang. */
const PRODI: [string, number, number][] = [
   ["S1 Psikologi", 7400, 1900],
   ["S1 Hukum Ekonomi Syari'ah", 7200, 2400],
   ["S1 Pendidikan Agama Islam", 6900, 1800],
   ["S1 Ekonomi Syariah", 6600, 2100],
   ["S1 Ilmu Hukum", 6300, 2000],
   ["S1 Pendidikan Guru MI", 5900, 1500],
   ["S1 Pendidikan Bahasa Inggris", 5600, 1450],
   ["S1 Teknologi Informasi", 5300, 1700],
   ["S1 Perbankan Syariah", 5100, 1650],
   ["S1 Pendidikan Bahasa Arab", 4300, 1200],
   ["S1 Ilmu Al-Qur'an dan Tafsir", 3900, 1350],
   ["S1 Ilmu Administrasi Negara", 3400, 1150],
   ["S1 Pendidikan TI", 2700, 800],
];

const JENIS_PENDAPATAN: [string, number][] = [
   ["UKT Sarjana", 62_400],
   ["SPP Pascasarjana", 3600],
   ["Pendidikan Profesi Guru", 1900],
   ["Ma'had Jami'ah", 1050],
   ["Semester Pendek", 480],
   ["Wisuda", 420],
   ["Formulir PMB", 400],
   ["Kuliah Pengabdian Masyarakat", 310],
   ["Sertifikasi Bahasa", 180],
   ["Cuti Akademik", 95],
   ["Praktikum", 90],
   ["Legalisir Dokumen", 45],
   ["Denda Perpustakaan", 30],
];

const TAGIHAN_PIUTANG: [string, number][] = [
   ["UKT Sarjana", 12_400],
   ["UKT Jalur Mandiri", 3900],
   ["Iuran Pengembangan Institusi", 1800],
   ["SPP Pascasarjana", 1250],
   ["Pendidikan Profesi Guru", 620],
   ["Ma'had Jami'ah", 410],
   ["Kuliah Pengabdian Masyarakat", 190],
   ["Semester Pendek", 150],
   ["Wisuda", 110],
   ["Praktikum", 75],
   ["Sertifikasi Bahasa", 45],
   ["Cuti Akademik", 30],
   ["Denda Perpustakaan", 20],
];

const daftar = (baris: [string, number][]) => baris.map(([nama, nilai]) => ({ id: nama, nama, nilai: nilai * JUTA }));

/**
 * DATA CONTOH, bukan data SIAKAD. Jumlahnya disamakan dengan periode terakhir `keuanganContoh` supaya cocok dengan card di beranda.
 * Ganti dengan data service setelah sumber tagihan dan pembayaran tersedia, lalu hapus file ini.
 */
export const detailKeuanganContoh = (kini: Date): DetailKeuangan => ({
   periode: `${kini.getFullYear()} Ganjil`,
   pendapatan: {
      pmb: PMB.map(([nama, nilai, target]) => ({ id: nama, nama, nilai: nilai * JUTA, target: target * JUTA })),
      mahasiswa: PRODI.map(([nama, nilai, piutang]) => ({ id: nama, nama, nilai: nilai * JUTA, target: (nilai + piutang) * JUTA })),
      jenis: daftar(JENIS_PENDAPATAN),
      lalu: { pmb: 320 * JUTA, mahasiswa: 78_680 * JUTA },
   },
   piutang: {
      mahasiswa: PRODI.map(([nama, , piutang]) => ({ id: nama, nama, nilai: piutang * JUTA })),
      tagihan: daftar(TAGIHAN_PIUTANG),
      lalu: 5000 * JUTA,
   },
});

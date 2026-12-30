import type { DetailTracer } from "./utils";

/** SIAKAD belum menyimpan data tracer study. Ganti dengan data service setelah tersedia, lalu hapus file ini. */
export const DETAIL_TRACER_KOSONG: DetailTracer = {
   responden: 0,
   rerata_bulan: 0,
   status: { Bekerja: 0, "Belum Bekerja": 0, Wiraswasta: 0, "Lanjut Studi": 0, "Mencari Kerja": 0 },
   waktu_tunggu: { "<0 Bulan": 0, "<3 Bulan": 0, "3-6 Bulan": 0, "7-12 Bulan": 0, "13-18 Bulan": 0, ">18 Bulan": 0 },
   tingkat: { Tinggi: 0, Sedang: 0, Rendah: 0 },
   kesesuaian: { "Sangat Sesuai": 0, Sesuai: 0, "Cukup Sesuai": 0, "Kurang Sesuai": 0, "Tidak Sesuai": 0 },
   tempat_kerja: { "Instansi Lokal": 0, "Instansi Nasional": 0, "Instansi Multinasional": 0, "Perusahaan Sendiri": 0 },
   lalu: null,
   per_prodi: {},
};

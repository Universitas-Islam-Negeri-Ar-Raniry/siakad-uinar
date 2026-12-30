export type ProdiLulusan = {
   id: string;
   nama: string;
   jumlah: number;
   rerata_ipk: number | null;
   terhitung_ipk: number;
   /** Dalam semester. */
   rerata_masa_studi: number | null;
   terhitung: number;
};

export type DetailLulusan = {
   /** Tahun akademik, misalnya 2025/2026. */
   tahun: string;
   jumlah: number;
   jumlah_lalu: number;
   per_prodi: ProdiLulusan[];
};

export const KESESUAIAN = ["Sangat Sesuai", "Sesuai", "Cukup Sesuai", "Kurang Sesuai", "Tidak Sesuai"] as const;
export type Kesesuaian = (typeof KESESUAIAN)[number];

export const STATUS_LULUSAN = ["Bekerja", "Belum Bekerja", "Wiraswasta", "Lanjut Studi", "Mencari Kerja"] as const;
export type StatusLulusan = (typeof STATUS_LULUSAN)[number];

/** `lama` menandai waktu tunggu lebih dari 6 bulan. */
export const WAKTU_TUNGGU = [
   { nama: "<0 Bulan", lama: false },
   { nama: "<3 Bulan", lama: false },
   { nama: "3-6 Bulan", lama: false },
   { nama: "7-12 Bulan", lama: true },
   { nama: "13-18 Bulan", lama: true },
   { nama: ">18 Bulan", lama: true },
] as const;
export type WaktuTunggu = (typeof WAKTU_TUNGGU)[number]["nama"];

export const TINGKAT_KESESUAIAN = ["Tinggi", "Sedang", "Rendah"] as const;
export type TingkatKesesuaian = (typeof TINGKAT_KESESUAIAN)[number];

export const TEMPAT_KERJA = ["Instansi Lokal", "Instansi Nasional", "Instansi Multinasional", "Perusahaan Sendiri"] as const;
export type TempatKerja = (typeof TEMPAT_KERJA)[number];

type RingkasanTracer = {
   responden: number;
   rerata_bulan: number;
   tingkat: Record<TingkatKesesuaian, number>;
};

export type DetailTracer = RingkasanTracer & {
   status: Record<StatusLulusan, number>;
   waktu_tunggu: Record<WaktuTunggu, number>;
   kesesuaian: Record<Kesesuaian, number>;
   tempat_kerja: Record<TempatKerja, number>;
   /** Tahun akademik sebelumnya; null bila tidak ada datanya. */
   lalu: RingkasanTracer | null;
   /** Menurut id program studi. */
   per_prodi: Record<string, { responden: number; rerata_bulan: number; kesesuaian: { persen: number; kategori: Kesesuaian } }>;
};

/** Dua desimal; 0 bila belum ada pembaginya. */
export const persenDari = (jumlah: number, total: number) => (total > 0 ? Math.round((jumlah / total) * 10_000) / 100 : 0);

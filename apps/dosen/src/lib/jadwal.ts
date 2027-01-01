export type StatusJadwal = "TERJADWAL" | "DIMULAI" | "SELESAI" | "DIGANTI";

export interface Ruang {
   kode: string;
   nama: string | null;
}

export interface Matakuliah {
   kode: string;
   nama: string;
   sks: number;
}

export const formatJam = (mulai: string | null, selesai: string | null): string =>
   mulai && selesai ? `${mulai} - ${selesai}` : "Jam belum diatur";

export const formatRuang = (ruang: Ruang | null): string =>
   ruang ? [ruang.kode, ruang.nama].filter(Boolean).join(" - ") : "Ruang belum diatur";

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

export interface Waktu {
   nama_hari: string;
   jam_mulai: string | null;
   jam_selesai: string | null;
   ruang: Ruang | null;
}

export interface Pertemuan extends Waktu {
   id: string;
   sesi: number;
   tanggal: string;
   jenis_pertemuan: string;
   termasuk_ujian: boolean;
   status_jadwal: StatusJadwal | null;
   dosen: string | null;
}

export interface Pengajar {
   nama_dosen_pengajar: string | null;
   status: "UTAMA" | "PENGGANTI" | null;
}

export const formatJam = (mulai: string | null, selesai: string | null): string =>
   mulai && selesai ? `${mulai} - ${selesai}` : "Jam belum diatur";

export const formatRuang = (ruang: Ruang | null): string =>
   ruang ? [ruang.kode, ruang.nama].filter(Boolean).join(" - ") : "Ruang belum diatur";

export const formatPengajar = (pengajar: Pengajar[]): string =>
   pengajar
      .filter((item) => item.nama_dosen_pengajar)
      .map((item) => (item.status === "PENGGANTI" ? `${item.nama_dosen_pengajar} (pengganti)` : item.nama_dosen_pengajar))
      .join(", ") || "-";

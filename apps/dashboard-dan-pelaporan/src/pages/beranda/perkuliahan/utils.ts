import { formatDesimal, tingkatCapaian } from "../utils";

export type Indikator = { nilai: number; total: number };

type DaftarIndikator = {
   kelas: Indikator;
   pembelajaran: Indikator;
   materi: Indikator;
   presensi_mahasiswa: Indikator;
   /** Null karena SIAKAD belum mencatat presensi dosen. */
   presensi_dosen: Indikator | null;
   kehadiran: Indikator;
};

export type KunciIndikator = keyof DaftarIndikator;

export type ProdiPerkuliahan = DaftarIndikator & {
   id: string;
   nama: string;
   /** Rerata persentase indikator yang tercatat, 0 sampai 100. */
   skor: number;
};

export type PekanPerkuliahan = Indikator & { pekan: number };

export type DetailPerkuliahan = {
   periode: { id_periode: number; nama: string };
   /** Pekan yang sedang atau terakhir berjalan; 0 bila perkuliahan belum dimulai. */
   pekan_berjalan: number;
   ringkasan: DaftarIndikator;
   /** Semester reguler sebelumnya; null bila periodenya tidak ada. */
   periode_lalu: { nama: string; ringkasan: DaftarIndikator } | null;
   per_prodi: ProdiPerkuliahan[];
   per_pekan: PekanPerkuliahan[];
};

/** Dua desimal; null bila tidak ada pembaginya. */
export const persenIndikator = (indikator: Indikator | null) =>
   indikator && indikator.total > 0 ? Math.round((indikator.nilai / indikator.total) * 10_000) / 100 : null;

export const teksPersen = (persen: number | null) => (persen === null ? "—" : `${formatDesimal(persen)}%`);

export const tingkatPersen = (persen: number) => tingkatCapaian(persen, 100);

export const keteranganPekan = (pekan: number) => (pekan > 0 ? ` sampai pekan ke-${pekan}` : ", belum ada pekan yang berjalan");

/** Pekan yang belum berjalan atau tidak punya kelas tidak digambar, bukan bernilai nol. */
export const persenPekan = (perPekan: PekanPerkuliahan[], pekanBerjalan: number) =>
   perPekan.map((item) => (item.pekan <= pekanBerjalan ? persenIndikator(item) : null));

import { endpoint, formatDesimal } from "../utils";

export const URL_PELAPORAN = `${endpoint}/pelaporan`;

export type ProdiPelaporan = {
   id: string;
   /** Jenjang dan singkatan, misalnya "S1 - PAI". */
   kode: string;
   nama: string;
   siakad: number;
   /** Null bila Feeder tidak bisa dihubungi atau prodinya belum dipasangkan dengan Feeder. */
   feeder: number | null;
};

export type DetailPelaporan = {
   periode: { id_periode: number; nama: string };
   /** `feeder` null bila Feeder tidak bisa dihubungi. */
   ringkasan: { siakad: number; feeder: number | null };
   per_prodi: ProdiPelaporan[];
};

export const FEEDER_GAGAL =
   "AKM Neo Feeder sedang tidak bisa diambil. Muat ulang halaman beberapa saat lagi atau periksa data di Profeeder.";

/** Pada periode 20231 sampai 20252, AKM Feeder satu prodi paling banyak 1,23 kali AKM Siakad. */
const RASIO_WAJAR = 1.5;

type JumlahAkm = { siakad: number; feeder: number | null };

/** Benar bila AKM Feeder jauh melebihi AKM Siakad, sehingga persentasenya tidak bermakna. */
export const siakadBelumLengkap = ({ siakad, feeder }: JumlahAkm) => feeder !== null && feeder > siakad * RASIO_WAJAR;

/** Alasan persentase tidak ditampilkan; null bila tidak ada kendala. */
export function kendalaPelaporan(jumlah: JumlahAkm) {
   if (jumlah.feeder === null) return FEEDER_GAGAL;
   return siakadBelumLengkap(jumlah) ? "AKM Siakad belum lengkap, jadi persentase pelaporannya belum bisa dihitung." : null;
}

/** Dua desimal; null bila tidak bisa dihitung atau AKM Siakad belum lengkap. Selisih sekecil apa pun tidak dibulatkan menjadi 100. */
export function persenPelaporan({ siakad, feeder }: JumlahAkm) {
   if (feeder === null || siakad === 0 || siakadBelumLengkap({ siakad, feeder })) return null;
   const persen = Math.round((feeder / siakad) * 10_000) / 100;
   if (persen !== 100 || feeder === siakad) return persen;
   return feeder < siakad ? 99.99 : 100.01;
}

/** 100% dan 0% ditulis tanpa desimal. */
export const teksPersen = (persen: number | null) =>
   persen === null ? "—" : `${formatDesimal(persen, Number.isInteger(persen) ? 0 : 2)}%`;

const LANGKAH = [100, 200, 500, 1000, 2000, 5000];
const GARIS_MAKSIMAL = 18;

/** Kelipatan 100 selama jumlah garisnya masih terbaca, lalu 200, 500, dan seterusnya. */
export const langkahSumbu = (terbesar: number) => LANGKAH.find((langkah) => terbesar / langkah <= GARIS_MAKSIMAL) ?? 10_000;

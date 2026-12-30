import { formatAngka } from "../utils";

export type BarisUang = {
   id: string;
   nama: string;
   nilai: number;
   /** Jumlah yang seharusnya diterima. */
   target?: number;
};

export type DetailKeuangan = {
   /** Misalnya "2026 Ganjil". */
   periode: string;
   pendapatan: {
      pmb: BarisUang[];
      /** Per program studi. */
      mahasiswa: BarisUang[];
      jenis: BarisUang[];
      lalu: { pmb: number; mahasiswa: number };
   };
   piutang: {
      /** Per program studi. */
      mahasiswa: BarisUang[];
      tagihan: BarisUang[];
      lalu: number;
   };
};

const JUTA = 1_000_000;
const MILIAR = 1000 * JUTA;
const GARIS_MAKSIMAL = 7;

/** Contoh: Rp 71.000.000.000. */
export const formatRupiah = (nilai: number) => `Rp ${formatAngka(nilai)}`;

export const jumlahkan = (baris: BarisUang[]) => baris.reduce((total, { nilai }) => total + nilai, 0);

/** Titik sumbu dari 0 sampai kelipatan 1, 2, atau 5 yang pertama kali memuat nilai terbesar dalam tujuh langkah. */
export function titikSumbu(terbesar: number) {
   let langkah = JUTA;
   for (let i = 0; terbesar / langkah > GARIS_MAKSIMAL; i++) langkah *= i % 3 === 1 ? 2.5 : 2;
   const jumlah = Math.max(1, Math.ceil(terbesar / langkah));
   return Array.from({ length: jumlah + 1 }, (_, i) => i * langkah);
}

const ringkas = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 1 });

/** Contoh: 20JT dan 2M (miliar). */
export function formatSumbu(nilai: number) {
   if (nilai === 0) return "0";
   return nilai >= MILIAR ? `${ringkas.format(nilai / MILIAR)}M` : `${ringkas.format(nilai / JUTA)}JT`;
}

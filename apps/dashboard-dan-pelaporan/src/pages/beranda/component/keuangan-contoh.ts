export type Keuangan = {
   tahun: number;
   /** Urut dari periode terlama. */
   per_periode: { nama: string; tagihan: number; terbayar: number }[];
   /** Dua belas bulan, Januari sampai Desember; `null` berarti bulannya belum tiba. */
   tahun_ini: (number | null)[];
   tahun_lalu: number[];
};

const MILIAR = 1_000_000_000;
const TAHUN_INI = [42, 24, 7, 3, 1.5, 2, 28, 31, 8, 2, 1, 0.5];
const TAHUN_LALU = [38, 22, 9, 4, 2, 3, 36, 33, 10, 3, 1.5, 0.5];

/** DATA CONTOH, bukan data SIAKAD. Ganti dengan data service setelah sumber tagihan dan pembayaran tersedia, lalu hapus file ini. */
export function keuanganContoh(kini: Date): Keuangan {
   const tahun = kini.getFullYear();
   const periode = (nama: string, tagihan: number, terbayar: number) => ({ nama, tagihan: tagihan * MILIAR, terbayar: terbayar * MILIAR });

   return {
      tahun,
      per_periode: [
         periode(`${tahun - 2} Pendek`, 0.4, 0.3),
         periode(`${tahun - 1} Ganjil`, 88, 84),
         periode(`${tahun - 1} Genap`, 84, 79),
         periode(`${tahun - 1} Pendek`, 0.6, 0.5),
         periode(`${tahun} Ganjil`, 92, 71),
      ],
      tahun_ini: TAHUN_INI.map((nilai, bulan) => (bulan <= kini.getMonth() ? nilai * MILIAR : null)),
      tahun_lalu: TAHUN_LALU.map((nilai) => nilai * MILIAR),
   };
}

export type Tracer = {
   responden: number;
   rerata_bulan: number;
   waktu_tunggu: { nama: string; jumlah: number }[];
   /** Jumlah responden per tingkat kesesuaian. */
   kesesuaian: { tinggi: number; sedang: number; rendah: number };
};

/** SIAKAD belum menyimpan data tracer study. Ganti dengan data service per jenjang setelah tersedia, lalu hapus nilai ini. */
export const TRACER_KOSONG: Tracer = {
   responden: 0,
   rerata_bulan: 0,
   waktu_tunggu: [
      { nama: "<6 Bulan", jumlah: 0 },
      { nama: "6–18 Bulan", jumlah: 0 },
      { nama: ">18 Bulan", jumlah: 0 },
   ],
   kesesuaian: { tinggi: 0, sedang: 0, rendah: 0 },
};

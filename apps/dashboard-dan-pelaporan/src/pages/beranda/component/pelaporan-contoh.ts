export type Pelaporan = {
   /** Tanggal ISO. */
   batas: string;
   per_data: { nama: string; tersinkron: number; total: number }[];
};

/** DATA CONTOH, bukan data SIAKAD. Ganti dengan data service setelah fasilitas pelaporan PDDikti dibuat, lalu hapus file ini. */
export const PELAPORAN_CONTOH: Pelaporan = {
   batas: "2027-04-30",
   per_data: [
      { nama: "Biodata mahasiswa", tersinkron: 950, total: 1000 },
      { nama: "Aktivitas kuliah mahasiswa", tersinkron: 800, total: 1000 },
      { nama: "KRS mahasiswa", tersinkron: 700, total: 1000 },
      { nama: "Nilai perkuliahan", tersinkron: 550, total: 1000 },
      { nama: "Mahasiswa lulus/keluar", tersinkron: 600, total: 1000 },
   ],
};

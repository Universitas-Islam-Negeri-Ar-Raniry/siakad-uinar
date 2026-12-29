export type ProdiMahasiswa = {
   id: string;
   nama: string;
   /** Mahasiswa berstatus Aktif ditambah yang tanpa status semester. */
   jumlah: number;
   /** Jumlah per id status; status tanpa mahasiswa tidak dicantumkan. */
   status: Record<string, number>;
   tanpa_status: number;
   lulus: number;
   /** Null bila tidak ada mahasiswa yang memiliki AKM. */
   ips: number | null;
   ipk: number | null;
   melebihi_batas: number;
};

export type ProdiMutasi = { id: string; nama: string; kode: string; total: number; jumlah: Record<string, number> };

/** `tingkat` berisi jumlah prestasi per id tingkat. */
export type ProdiPrestasi = { id: string; nama: string; mahasiswa: number; total: number; tingkat: Record<string, number> };

type Ringkasan = { ips: number | null; ipk: number | null; melebihi_batas: number };

export type DetailMahasiswa = {
   periode: { id_periode: number; nama: string };
   ringkasan: Ringkasan;
   /** Semester reguler sebelumnya; null bila periodenya tidak ada. */
   periode_lalu: (Ringkasan & { nama: string }) | null;
   per_prodi: ProdiMahasiswa[];
   mutasi: { jenis: { id: string; nama: string; jumlah: number }[]; per_prodi: ProdiMutasi[] };
   prestasi: ProdiPrestasi[];
};

/** Langkah sumbu bulat (1, 2, 5, 10, 20, …) agar garis kisi paling banyak sepuluh; nilai sampai 100 memakai kelipatan 10. */
export function langkahSumbu(terbesar: number) {
   for (let pangkat = 1; ; pangkat *= 10) {
      const langkah = [1, 2, 5].map((angka) => angka * pangkat).find((calon) => calon * 10 >= terbesar);
      if (langkah) return langkah;
   }
}

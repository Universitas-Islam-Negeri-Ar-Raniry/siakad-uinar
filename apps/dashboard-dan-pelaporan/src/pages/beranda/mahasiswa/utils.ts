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

/** Perubahan dalam persen, dua desimal. Dari nol ke suatu nilai dihitung naik 100%. */
export function persenPerubahan(nilai: number | null, lalu: number | null) {
   if (nilai === null || lalu === null) return null;
   if (lalu === 0) return nilai === 0 ? 0 : 100;
   return Math.round(((nilai - lalu) / lalu) * 10_000) / 100;
}

export type Arah = "naik" | "turun";

type Nilai = string | number | null;

/** Nilai kosong selalu di akhir; nilai yang sama diurutkan menurut nama. */
export function urutkan<T extends { nama: string }>(baris: T[], ambil: (item: T) => Nilai, arah: Arah): T[] {
   const tanda = arah === "naik" ? 1 : -1;

   return [...baris].sort((a, b) => {
      const [x, y] = [ambil(a), ambil(b)];
      if (x === null || y === null) return Number(x === null) - Number(y === null) || a.nama.localeCompare(b.nama);
      const beda = typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y));
      return beda * tanda || a.nama.localeCompare(b.nama);
   });
}

/** Langkah sumbu bulat (1, 2, 5, 10, 20, …) agar garis kisi paling banyak sepuluh; nilai sampai 100 memakai kelipatan 10. */
export function langkahSumbu(terbesar: number) {
   for (let pangkat = 1; ; pangkat *= 10) {
      const langkah = [1, 2, 5].map((angka) => angka * pangkat).find((calon) => calon * 10 >= terbesar);
      if (langkah) return langkah;
   }
}

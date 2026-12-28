/** Aturan murni dashboard admin PMB: tanpa I/O agar bisa diuji langsung. Semua tanggal berupa string `YYYY-MM-DD`. */

export type TahapKode =
   | "BELUM_MULAI"
   | "PENDAFTARAN"
   | "FINALISASI"
   | "PERBAIKAN_BERKAS"
   | "MENUNGGU_PENGUMUMAN"
   | "MENUJU_DAFTAR_ULANG"
   | "DAFTAR_ULANG"
   | "SELESAI";

export type JadwalPeriode = {
   tanggal_mulai: string;
   tanggal_berakhir: string;
   tanggal_akhir_finalisasi: string;
   tanggal_akhir_perbaikan_berkas: string | null;
   tanggal_pengumuman: string | null;
   tanggal_awal_daftar_ulang: string;
   tanggal_akhir_daftar_ulang: string;
};

export type Tahap = { kode: TahapKode; label: string; batas: string | null; sisa_hari: number | null };

const LABEL_TAHAP: Record<TahapKode, string> = {
   BELUM_MULAI: "Belum dimulai",
   PENDAFTARAN: "Pendaftaran",
   FINALISASI: "Finalisasi data",
   PERBAIKAN_BERKAS: "Perbaikan berkas",
   MENUNGGU_PENGUMUMAN: "Menunggu pengumuman",
   MENUJU_DAFTAR_ULANG: "Menuju daftar ulang",
   DAFTAR_ULANG: "Daftar ulang",
   SELESAI: "Selesai",
};

const HARI_MS = 86_400_000;

const keUtc = (tanggal: string) => {
   const [tahun, bulan, hari] = tanggal.split("-").map(Number);
   return Date.UTC(tahun, bulan - 1, hari);
};

const selisihHari = (dari: string, ke: string) => Math.round((keUtc(ke) - keUtc(dari)) / HARI_MS);

const geserHari = (tanggal: string, jumlah: number) => new Date(keUtc(tanggal) + jumlah * HARI_MS).toISOString().slice(0, 10);

export const hariIniJakarta = (now: Date = new Date()) => new Date(now.getTime() + 7 * 3_600_000).toISOString().slice(0, 10);

const buatTahap = (kode: TahapKode, batas: string | null, hariIni: string): Tahap => ({
   kode,
   label: LABEL_TAHAP[kode],
   batas,
   sisa_hari: batas ? selisihHari(hariIni, batas) : null,
});

/** Tahap periode pada `hariIni`; batas tiap tahap inklusif. Tahap bertanggal null dilewati. */
export const tentukanTahap = (jadwal: JadwalPeriode, hariIni: string): Tahap => {
   if (hariIni < jadwal.tanggal_mulai) return buatTahap("BELUM_MULAI", jadwal.tanggal_mulai, hariIni);
   if (hariIni <= jadwal.tanggal_berakhir) return buatTahap("PENDAFTARAN", jadwal.tanggal_berakhir, hariIni);
   if (hariIni <= jadwal.tanggal_akhir_finalisasi) return buatTahap("FINALISASI", jadwal.tanggal_akhir_finalisasi, hariIni);
   if (jadwal.tanggal_akhir_perbaikan_berkas && hariIni <= jadwal.tanggal_akhir_perbaikan_berkas) {
      return buatTahap("PERBAIKAN_BERKAS", jadwal.tanggal_akhir_perbaikan_berkas, hariIni);
   }
   if (hariIni < jadwal.tanggal_awal_daftar_ulang) {
      // Setelah pengumuman (atau tanpa tanggal pengumuman) batasnya awal daftar ulang, agar sisa hari tidak negatif.
      if (jadwal.tanggal_pengumuman && hariIni <= jadwal.tanggal_pengumuman) {
         return buatTahap("MENUNGGU_PENGUMUMAN", jadwal.tanggal_pengumuman, hariIni);
      }
      return buatTahap("MENUJU_DAFTAR_ULANG", jadwal.tanggal_awal_daftar_ulang, hariIni);
   }
   if (hariIni <= jadwal.tanggal_akhir_daftar_ulang) return buatTahap("DAFTAR_ULANG", jadwal.tanggal_akhir_daftar_ulang, hariIni);
   return buatTahap("SELESAI", null, hariIni);
};

const LABEL_JADWAL: [keyof JadwalPeriode, string][] = [
   ["tanggal_mulai", "Pendaftaran dibuka"],
   ["tanggal_berakhir", "Pendaftaran ditutup"],
   ["tanggal_akhir_finalisasi", "Batas finalisasi data"],
   ["tanggal_akhir_perbaikan_berkas", "Batas perbaikan berkas"],
   ["tanggal_pengumuman", "Pengumuman kelulusan"],
   ["tanggal_awal_daftar_ulang", "Daftar ulang dibuka"],
   ["tanggal_akhir_daftar_ulang", "Daftar ulang ditutup"],
];

/** Daftar tanggal penting periode untuk timeline, urut tanggal; tanggal null dilewati. */
export const daftarJadwal = (jadwal: JadwalPeriode) =>
   LABEL_JADWAL.flatMap(([kode, label]) => {
      const tanggal = jadwal[kode];
      return tanggal ? [{ kode, label, tanggal }] : [];
   }).sort((a, b) => a.tanggal.localeCompare(b.tanggal));

/** Deret `jumlahHari` hari berakhir di `hariIni`, urut naik; hari tanpa baris bernilai 0. */
export const isiHariKosong = (rows: { tanggal: string; jumlah: number }[], hariIni: string, jumlahHari = 14) => {
   const peta = new Map(rows.map((row) => [row.tanggal, row.jumlah]));
   return Array.from({ length: jumlahHari }, (_, i) => {
      const tanggal = geserHari(hariIni, i - jumlahHari + 1);
      return { tanggal, jumlah: peta.get(tanggal) ?? 0 };
   });
};

/** Persen kuota terisi (lunas / kuota), 1 desimal; kuota kosong atau 0 → null. */
export const persenKuota = (lunas: number, kuota: number | null) => (kuota ? Math.round((lunas / kuota) * 1000) / 10 : null);

/** Periode default dashboard dari daftar kandidat (sudah urut prioritas): yang sedang berjalan dulu, selain itu yang pertama. */
export const pilihPeriodeDefault = <T extends { jadwal: JadwalPeriode }>(kandidat: T[], hariIni: string): T | null =>
   kandidat.find((item) => !["BELUM_MULAI", "SELESAI"].includes(tentukanTahap(item.jadwal, hariIni).kode)) ?? kandidat[0] ?? null;

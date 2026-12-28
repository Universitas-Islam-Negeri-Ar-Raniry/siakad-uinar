/** Helper murni dashboard admin PMB: tanpa I/O agar bisa diuji langsung. */
import { pilihPeriodeDefault, type JadwalPeriode } from "./aturan";

export type Item = { label: string; jumlah: number };
export type Persen = number | null;

/** Persen `bagian` dari `total`, 1 desimal; total 0 → null. */
export const persen = (bagian: number, total: number): Persen => (total ? Math.round((bagian / total) * 1000) / 10 : null);

/** `n` item terbesar (urut turun); sisanya dijumlah jadi satu baris `labelLainnya` bila jumlahnya > 0. */
export const potongTop = (items: Item[], n: number, labelLainnya = "Lainnya"): Item[] => {
   const urut = [...items].sort((a, b) => b.jumlah - a.jumlah);
   const atas = urut.slice(0, n);
   const sisa = urut.slice(n).reduce((total, item) => total + item.jumlah, 0);
   return sisa > 0 ? [...atas, { label: labelLainnya, jumlah: sisa }] : atas;
};

/** Histogram: `batas` = tepi atas eksklusif tiap bucket (nilai == batas masuk bucket berikutnya; ≥ batas terakhir masuk bucket terakhir); `label` berisi batas.length + 1 nama. */
export const bucket = (nilai: number[], batas: number[], label: string[]): Item[] => {
   const jumlah = label.map(() => 0);
   for (const n of nilai) {
      const idx = batas.findIndex((tepi) => n < tepi);
      jumlah[idx === -1 ? batas.length : idx] += 1;
   }
   return label.map((nama, i) => ({ label: nama, jumlah: jumlah[i] }));
};

/** Periode akademik default dari kandidat (sudah urut prioritas): yang sedang berjalan dulu, selain itu yang pertama. */
export const pilihPeriodeAkademikDefault = (kandidat: { id_periode: number; jadwal: JadwalPeriode }[], hariIni: string): number | null =>
   pilihPeriodeDefault(kandidat, hariIni)?.id_periode ?? null;

export const LANGKAH_PROSES = [
   { kode: "peminat", label: "Peminat" },
   { kode: "pendaftar", label: "Pendaftar" },
   { kode: "biodata", label: "Mengisi Biodata" },
   { kode: "finalisasi", label: "Finalisasi Data" },
   { kode: "seleksi", label: "Mengikuti Seleksi" },
   { kode: "lulus", label: "Lulus" },
   { kode: "daftar_ulang", label: "Daftar Ulang" },
   { kode: "nim", label: "Generate NIM" },
] as const;

export type KodeProses = (typeof LANGKAH_PROSES)[number]["kode"];

/**
 * Susun langkah proses. Peminat (belum bayar) dan Pendaftar (sudah bayar) tidak saling tumpang, jadi persen dihitung
 * terhadap total akun (peminat + pendaftar). Berhenti = selisih dari langkah sebelumnya (min 0), mulai setelah Pendaftar.
 */
export const susunProses = (baris: Record<KodeProses, number>) => {
   const total = baris.peminat + baris.pendaftar;
   return LANGKAH_PROSES.map(({ kode, label }, i) => ({
      kode,
      label,
      jumlah: baris[kode],
      persen_total: persen(baris[kode], total),
      berhenti: i <= 1 ? 0 : Math.max(0, baris[LANGKAH_PROSES[i - 1].kode] - baris[kode]),
   }));
};

/** Periode pembanding = periode yang sama setahun sebelumnya (id_periode − 10). */
export const periodePembanding = (id_periode: number): number => id_periode - 10;

export type Frekuensi = "harian" | "mingguan" | "bulanan";
export type Perhitungan = "jumlah" | "kumulatif";

const NAMA_BULAN = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
const HARI_MS = 86_400_000;

/** `YYYY-MM-DD` → UTC tengah malam, agar tidak bergantung zona waktu mesin. */
const keUtc = (tanggal: string): Date => {
   const [y, m, d] = tanggal.slice(0, 10).split("-").map(Number);
   return new Date(Date.UTC(y, m - 1, d));
};
const keTanggal = (d: Date): string => d.toISOString().slice(0, 10);
const senin = (d: Date): Date => new Date(d.getTime() - ((d.getUTCDay() + 6) % 7) * HARI_MS);

/** Tahun & nomor minggu ISO-8601 dari tanggal Senin (minggu milik tahun Kamisnya). */
const mingguIso = (seninUtc: Date): { tahun: number; minggu: number } => {
   const kamis = new Date(seninUtc.getTime() + 3 * HARI_MS);
   const tahun = kamis.getUTCFullYear();
   const awal = Date.UTC(tahun, 0, 1);
   return { tahun, minggu: Math.floor((kamis.getTime() - awal) / HARI_MS / 7) + 1 };
};

/** Kunci ember: harian `YYYY-MM-DD`, mingguan = tanggal Senin ISO, bulanan `YYYY-MM`. */
export const kunciEmber = (tanggal: string, f: Frekuensi): string => {
   if (f === "harian") return tanggal.slice(0, 10);
   if (f === "bulanan") return tanggal.slice(0, 7);
   return keTanggal(senin(keUtc(tanggal)));
};

const labelEmber = (ember: string, f: Frekuensi): string => {
   if (f === "bulanan") return `${NAMA_BULAN[Number(ember.slice(5, 7)) - 1]} ${ember.slice(0, 4)}`;
   if (f === "harian") return `${Number(ember.slice(8, 10))} ${NAMA_BULAN[Number(ember.slice(5, 7)) - 1]}`;
   const { tahun, minggu } = mingguIso(keUtc(ember));
   return `Mg ${minggu} ${tahun}`;
};

const emberBerikut = (ember: string, f: Frekuensi): string => {
   if (f === "bulanan") {
      const [y, m] = ember.split("-").map(Number);
      return keTanggal(new Date(Date.UTC(y, m, 1))).slice(0, 7);
   }
   return keTanggal(new Date(keUtc(ember).getTime() + (f === "harian" ? 1 : 7) * HARI_MS));
};

/** Isi semua ember dari `dari` s.d. `sampai` (inklusif, urut naik); ember tanpa data = 0; kumulatif = jumlah berjalan. Baris di luar rentang diabaikan. */
export const isiEmber = <K extends string>(
   rows: ({ ember: string } & Record<K, number>)[],
   seri: readonly K[],
   dari: string,
   sampai: string,
   f: Frekuensi,
   p: Perhitungan,
): ({ ember: string; label: string } & Record<K, number>)[] => {
   const awal = kunciEmber(dari, f);
   const akhir = kunciEmber(sampai, f);
   const peta = new Map(rows.map((r) => [r.ember, r]));
   const berjalan = Object.fromEntries(seri.map((k) => [k, 0])) as Record<K, number>;
   const hasil: ({ ember: string; label: string } & Record<K, number>)[] = [];
   for (let ember = awal; ember <= akhir; ember = emberBerikut(ember, f)) {
      const baris = peta.get(ember);
      const item = { ember, label: labelEmber(ember, f) } as { ember: string; label: string } & Record<K, number>;
      for (const k of seri) {
         const nilai = baris?.[k] ?? 0;
         berjalan[k] += nilai;
         item[k] = (p === "kumulatif" ? berjalan[k] : nilai) as ({ ember: string; label: string } & Record<K, number>)[K];
      }
      hasil.push(item);
   }
   return hasil;
};

export type JenisAsal = "provinsi" | "kab_kota" | "sekolah";
export type QueryAsal = { jenis: JenisAsal; jumlah: 3 | 5 | 10; id_provinsi: string; id_kab_kota: string };

const JENIS_ASAL: JenisAsal[] = ["provinsi", "kab_kota", "sekolah"];
const JUMLAH_ASAL = [3, 5, 10] as const;

/** Query filter asal dari querystring; nilai tak valid → bawaan (kab_kota, 3). Kab/kota tanpa provinsi diabaikan. */
export const normalQueryAsal = (query: Record<string, unknown>): QueryAsal => {
   // ajv coerceTypes mengubah query integer jadi number, jadi angka ikut diterima.
   const teks = (v: unknown) => (typeof v === "number" ? String(v) : typeof v === "string" ? v.trim() : "");
   const jenis = teks(query.jenis) as JenisAsal;
   const jumlah = Number(teks(query.jumlah));
   const id_provinsi = teks(query.id_provinsi);
   return {
      jenis: JENIS_ASAL.includes(jenis) ? jenis : "kab_kota",
      jumlah: (JUMLAH_ASAL as readonly number[]).includes(jumlah) ? (jumlah as 3 | 5 | 10) : 3,
      id_provinsi,
      id_kab_kota: id_provinsi ? teks(query.id_kab_kota) : "",
   };
};

/** Kelompokkan baris asal per prodi; urutan prodi = kemunculan pertama, urutan item = urutan `rows` (SQL sudah mengurutkan). */
export const kelompokkanAsal = (rows: { id_prodi: string; label: string; jumlah: number }[]): { id_prodi: string; items: Item[] }[] => {
   const peta = new Map<string, Item[]>();
   for (const { id_prodi, label, jumlah } of rows) {
      const items = peta.get(id_prodi) ?? [];
      items.push({ label, jumlah });
      peta.set(id_prodi, items);
   }
   return [...peta].map(([id_prodi, items]) => ({ id_prodi, items }));
};

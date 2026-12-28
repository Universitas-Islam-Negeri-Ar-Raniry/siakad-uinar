export const endpoint = "/dashboard";

export type TahapKode =
   | "BELUM_MULAI"
   | "PENDAFTARAN"
   | "FINALISASI"
   | "PERBAIKAN_BERKAS"
   | "MENUNGGU_PENGUMUMAN"
   | "MENUJU_DAFTAR_ULANG"
   | "DAFTAR_ULANG"
   | "SELESAI";

export type Antrian = {
   perlu_verifikasi: number;
   menunggu_perbaikan: number;
   foto_menunggu: number;
   daftar_ulang_belum_lunas: number;
};

export type Tahap = { kode: TahapKode; label: string; batas: string | null; sisa_hari: number | null };

type StatusTautan = "PERLU_VERIFIKASI" | "MENUNGGU_PERBAIKAN";

/** Tautan ke daftar pendaftar yang terfilter sama persis dengan hitungan antrian. */
export type FilterBeranda = { id_periode: number; id_gelombang?: string; id_jalur_pendaftaran?: number };

export const tautanPendaftar = (filter: FilterBeranda, status: StatusTautan) =>
   `/pendaftar?${new URLSearchParams({
      id_periode: String(filter.id_periode),
      ...(filter.id_gelombang ? { id_gelombang: filter.id_gelombang } : {}),
      ...(filter.id_jalur_pendaftaran ? { id_jalur_pendaftaran: String(filter.id_jalur_pendaftaran) } : {}),
      status_verifikasi_berkas: status,
      aktif: "IYA",
   })}`;

export type ItemAntrian = { kode: keyof Antrian; label: string; keterangan: string; jumlah: number; status?: StatusTautan };

const ITEM_ANTRIAN: Omit<ItemAntrian, "jumlah">[] = [
   {
      kode: "perlu_verifikasi",
      label: "Berkas perlu diverifikasi",
      keterangan: "Pendaftar final dengan berkas atau foto menunggu diperiksa.",
      status: "PERLU_VERIFIKASI",
   },
   {
      kode: "menunggu_perbaikan",
      label: "Menunggu perbaikan pendaftar",
      keterangan: "Berkas ditolak atau belum lengkap; pendaftar perlu mengunggah ulang.",
      status: "MENUNGGU_PERBAIKAN",
   },
   { kode: "foto_menunggu", label: "Foto belum diverifikasi", keterangan: "Sudah termasuk dalam hitungan berkas perlu diverifikasi." },
   {
      kode: "daftar_ulang_belum_lunas",
      label: "Daftar ulang belum lunas",
      keterangan: "Sudah konfirmasi daftar ulang, pembayaran belum ditandai lunas.",
   },
];

/** Urutan item antrian; saat tahap daftar ulang, item daftar ulang dinaikkan ke atas. */
export const urutAntrian = (antrian: Antrian, tahap: TahapKode): ItemAntrian[] => {
   const items = ITEM_ANTRIAN.map((item) => ({ ...item, jumlah: antrian[item.kode] }));
   if (tahap !== "DAFTAR_ULANG") return items;
   return [
      ...items.filter((item) => item.kode === "daftar_ulang_belum_lunas"),
      ...items.filter((item) => item.kode !== "daftar_ulang_belum_lunas"),
   ];
};

export const formatAngka = (value: number) => value.toLocaleString("id-ID");

/** Teks tahap untuk header, mis. "Perbaikan berkas · berakhir 19 Des (5 hari lagi)". */
export const teksTahap = (tahap: Tahap, formatTanggal: (tanggal: string) => string) => {
   if (!tahap.batas || tahap.sisa_hari === null) return tahap.label;
   const KATA: Partial<Record<TahapKode, string>> = {
      BELUM_MULAI: "dimulai",
      MENUNGGU_PENGUMUMAN: "pengumuman",
      MENUJU_DAFTAR_ULANG: "daftar ulang dibuka",
   };
   const kata = KATA[tahap.kode] ?? "berakhir";
   const sisa = tahap.sisa_hari === 0 ? "hari ini" : `${tahap.sisa_hari} hari lagi`;
   return `${tahap.label} · ${kata} ${formatTanggal(tahap.batas)} (${sisa})`;
};

export type NamaTab =
   | "statistik"
   | "statistik-tren"
   | "info-grafik"
   | "info-grafik-asal"
   | "funnel-bulanan"
   | "mahasiswa"
   | "wilayah"
   | "sekolah"
   | "perguruan-tinggi"
   | "seleksi"
   | "kuesioner"
   | "orang-tua";

/** Urutan tab sesuai spesifikasi; `kode` = segmen endpoint `/dashboard/<kode>`. */
export const TAB_LIST: { kode: NamaTab; label: string }[] = [
   { kode: "statistik", label: "Statistik" },
   { kode: "info-grafik", label: "Info Grafik" },
   { kode: "funnel-bulanan", label: "Funnel Bulanan" },
   { kode: "mahasiswa", label: "Mahasiswa" },
   { kode: "wilayah", label: "Wilayah" },
   { kode: "sekolah", label: "Sekolah" },
   { kode: "perguruan-tinggi", label: "Perguruan Tinggi" },
   { kode: "seleksi", label: "Seleksi" },
   { kode: "kuesioner", label: "Kuesioner" },
   { kode: "orang-tua", label: "Orang Tua" },
];

/** Filter lingkup dari URL; string kosong = tidak difilter. */
export type FilterLingkup = { periode: string; gelombang: string; jalur: string };

/** Tab aktif dari hash URL (`#wilayah`); hash kosong/tak dikenal = statistik. */
export const tabDariUrl = (hash: string): NamaTab => {
   const tab = hash.replace(/^#/, "");
   return TAB_LIST.find((item) => item.kode === tab)?.kode ?? "statistik";
};

export const filterDariUrl = (search: string): FilterLingkup => {
   const params = new URLSearchParams(search);
   return { periode: params.get("periode") ?? "", gelombang: params.get("gelombang") ?? "", jalur: params.get("jalur") ?? "" };
};

/** Query endpoint dashboard; key kosong tidak dikirim (periode kosong = default backend). */
export const queryLingkup = (filter: FilterLingkup): Record<string, string> => ({
   ...(filter.periode ? { id_periode: filter.periode } : {}),
   ...(filter.gelombang ? { id_gelombang: filter.gelombang } : {}),
   ...(filter.jalur ? { id_jalur_pendaftaran: filter.jalur } : {}),
});

export type OpsiFilter = {
   periode: { id_periode: number; nama: string }[];
   gelombang: { id: string; nama: string }[];
   jalur: { id: number; nama: string }[];
   /** Periode yang dipakai backend bila `?periode=` kosong. */
   default_id_periode: number | null;
};

/** Ubah satu param URL; ganti periode menghapus gelombang dan provinsi (id milik periode lama), jalur tetap. */
export const ubahFilter = (search: string, key: string, value: string): URLSearchParams => {
   const next = new URLSearchParams(search);
   if (value) next.set(key, value);
   else next.delete(key);
   if (key === "periode") {
      next.delete("gelombang");
      next.delete("provinsi");
   }
   return next;
};

/** Provinsi terpilih di tab Wilayah (`?provinsi=`); kosong = ikut bawaan backend (provinsi terbanyak). */
export const provinsiDariUrl = (search: string): string => new URLSearchParams(search).get("provinsi") ?? "";

/** Langkah warna sequential 1..5 (`--chart-1..5`, terang → gelap) menurut jumlah terhadap yang terbesar; max 0 → 1. */
export const langkahWarna = (jumlah: number, max: number): 1 | 2 | 3 | 4 | 5 =>
   max > 0 ? ((Math.min(4, Math.floor((jumlah / max) * 5)) + 1) as 1 | 2 | 3 | 4 | 5) : 1;

const BULAN_SINGKAT = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

/** `2026-12` → "Des 2026"; format tak dikenal dikembalikan apa adanya. */
export const labelBulan = (bulan: string): string => {
   const cocok = /^(\d{4})-(\d{2})$/.exec(bulan);
   const nama = cocok ? BULAN_SINGKAT[Number(cocok[2]) - 1] : undefined;
   return cocok && nama ? `${nama} ${cocok[1]}` : bulan;
};

/** Persen 1 desimal untuk tampilan; null → "—". */
/** Persen > 100 adalah artefak data (mis. diterima > hadir pada jalur bebas tes); tampilkan "—" (null). */
export const persenWajar = (p: number | null): number | null => (p !== null && p > 100 ? null : p);

export const teksPersen = (value: number | null) => (value === null ? "—" : `${value.toLocaleString("id-ID")}%`);

export const LANGKAH_TAHAP = ["Pendaftaran", "Finalisasi", "Perbaikan berkas", "Pengumuman", "Daftar ulang"] as const;

const INDEKS_TAHAP: Record<TahapKode, number> = {
   BELUM_MULAI: -1,
   PENDAFTARAN: 0,
   FINALISASI: 1,
   PERBAIKAN_BERKAS: 2,
   MENUNGGU_PENGUMUMAN: 3,
   MENUJU_DAFTAR_ULANG: 4,
   DAFTAR_ULANG: 4,
   SELESAI: LANGKAH_TAHAP.length,
};

/** Posisi tahap di stepper `LANGKAH_TAHAP`: -1 belum mulai, panjang daftar = semua selesai. */
export const indeksTahap = (kode: TahapKode) => INDEKS_TAHAP[kode];

/** Persen `bagian` dari `total`, 1 desimal; total 0 → null (sama dengan `persen()` backend). */
export const persenDari = (bagian: number, total: number): number | null => (total ? Math.round((bagian / total) * 1000) / 10 : null);

/** Label periode akademik pembanding (id − 10, mis. 20262 → "2025/2026 Genap"); dipakai bila backend tak mengirim pembanding. */
export const labelPembanding = (idPeriode: number): string => {
   const lalu = idPeriode - 10;
   const tahun = Math.floor(lalu / 10);
   return `${tahun}/${tahun + 1} ${lalu % 10 === 1 ? "Ganjil" : "Genap"}`;
};

export type BarisProses = {
   kode: string;
   label: string;
   utama: number;
   pembanding: number | null;
   persenUtama: number | null;
   persenPembanding: number | null;
};

type LangkahProses = { kode: string; label: string; jumlah: number; persen_total: number | null };

/** Sejajarkan langkah periode utama dengan pembanding (menurut urutan); pembanding null → kolom pembanding null. */
export const gabungProses = (utama: LangkahProses[], pembanding: LangkahProses[] | null): BarisProses[] =>
   utama.map((langkah, i) => ({
      kode: langkah.kode,
      label: langkah.label,
      utama: langkah.jumlah,
      pembanding: pembanding?.[i]?.jumlah ?? null,
      persenUtama: langkah.persen_total,
      persenPembanding: pembanding?.[i]?.persen_total ?? null,
   }));

export type JenisOrtu = "ayah" | "ibu" | "wali";

export const DAFTAR_ORTU: { kode: JenisOrtu; label: string }[] = [
   { kode: "ayah", label: "Ayah" },
   { kode: "ibu", label: "Ibu" },
   { kode: "wali", label: "Wali" },
];

/** Jenis orang tua di tab Orang Tua (`?ortu=`); kosong atau tak dikenal → ayah. */
export const ortuDariUrl = (search: string): JenisOrtu => {
   const nilai = new URLSearchParams(search).get("ortu");
   return DAFTAR_ORTU.find((item) => item.kode === nilai)?.kode ?? "ayah";
};

/** Ember mingguan (Senin, `YYYY-MM-DD`) → "14–20 Des 2026"; lintas bulan/tahun menampilkan kedua ujung. Aman UTC. */
export const rentangMinggu = (ember: string): string => {
   const cocok = /^(\d{4})-(\d{2})-(\d{2})$/.exec(ember);
   if (!cocok) return ember;
   const awal = new Date(Date.UTC(Number(cocok[1]), Number(cocok[2]) - 1, Number(cocok[3])));
   const akhir = new Date(awal.getTime() + 6 * 86_400_000);
   const bagian = (d: Date) => ({ h: d.getUTCDate(), b: BULAN_SINGKAT[d.getUTCMonth()], t: d.getUTCFullYear() });
   const a = bagian(awal);
   const z = bagian(akhir);
   if (a.t !== z.t) return `${a.h} ${a.b} ${a.t} – ${z.h} ${z.b} ${z.t}`;
   if (a.b !== z.b) return `${a.h} ${a.b} – ${z.h} ${z.b} ${z.t}`;
   return `${a.h}–${z.h} ${z.b} ${z.t}`;
};

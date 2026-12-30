export const endpoint = "/beranda";

/** Bagian bertanda `data-tanpa-skeleton`, misalnya baris di luar batas gulir, tidak ikut direkam sebagai skeleton. */
export const SNAPSHOT_SKELETON = { excludeSelectors: ["[data-tanpa-skeleton]"] };

export type OpsiFilter = {
   periode: { id_periode: number; nama: string }[];
   default_id_periode: number | null;
   fakultas: { id: string; nama: string; program_studi: { id: string; nama: string }[] }[];
};

/** `peminat` belum membayar formulir, `pendaftar` sudah; keduanya tidak tumpang tindih. */
export type TahapPenerimaan = { peminat: number; pendaftar: number; diterima: number; daftar_ulang: number };

type ProdiBerakhir = { nama: string; tanggal: string };

export type LulusanJenjang = {
   jenjang: string;
   jumlah: number;
   rerata_ipk: number | null;
   terhitung_ipk: number;
   /** Dalam semester. */
   rerata_masa_studi: number | null;
   batas_masa_studi: number;
   tepat_waktu: number;
   terhitung: number;
};

export type Dashboard = {
   periode: { id_periode: number; nama: string; status: "belum_mulai" | "berjalan" | "selesai" };
   mahasiswa: {
      total: number;
      aktif: number;
      status: { id: string; nama: string; jumlah: number }[];
      rerata_ips: number | null;
      /** Belum keluar sampai periode ini, tetapi tidak punya status semester. */
      tanpa_status: number;
      keluar: { id: string; nama: string; jumlah: number }[];
   };
   akreditasi: {
      perguruan_tinggi: { peringkat: string | null; tanggal_berakhir: string | null } | null;
      /** Sama dengan jumlah `per_peringkat`, `kedaluwarsa`, dan `belum_diisi`; setiap prodi masuk satu kelompok. */
      total: number;
      per_peringkat: { peringkat: string; jumlah: number }[];
      kedaluwarsa: number;
      belum_diisi: number;
      berakhir: ProdiBerakhir[];
      segera_berakhir: ProdiBerakhir[];
      per_prodi: {
         id: string;
         nama: string;
         lembaga: string | null;
         peringkat: string | null;
         tanggal: string | null;
         kondisi: "kedaluwarsa" | "segera_berakhir" | "belum_diisi" | "berlaku";
      }[];
   };
   /** Diterima bagian dari pendaftar, daftar ulang bagian dari diterima. */
   penerimaan: TahapPenerimaan & {
      nim: number;
      /** Semester yang sama tahun lalu; null bila periodenya tidak ada. */
      pembanding: (TahapPenerimaan & { nama: string }) | null;
      /** Calon mahasiswa, sudah atau belum membayar, menurut pilihan pertama; terbanyak lebih dulu. */
      per_prodi: { id: string; nama: string; jumlah: number }[];
      /** Hanya diisi bila periode terpilih tidak punya calon mahasiswa. */
      periode_terakhir: { id_periode: number; nama: string } | null;
   };
   dosen: { dosen: number; kelas: number; rasio_mahasiswa: number | null };
   lulusan: {
      jumlah: number;
      per_jenjang: LulusanJenjang[];
   };
   lulusan_tahunan: {
      /** Tahun akademik, misalnya 2026/2027. */
      tahun: string;
      /** Semua jenjang yang punya prodi; null berarti tidak ada lulusan pada tahun itu. */
      jenjang: { jenjang: string; nama: string; tahun_ini: LulusanJenjang | null; tahun_lalu: LulusanJenjang | null }[];
   };
   pembelajaran: {
      terlaksana: number;
      sesi: number;
      per_prodi: { id: string; nama: string; terlaksana: number; sesi: number }[];
   };
   kehadiran: {
      pertemuan: number;
      hadir: number;
      tercatat: number;
      per_prodi: { id: string; nama: string; hadir: number; tercatat: number }[];
   };
};

/** `unit` berbentuk `fakultas:{id}` atau `prodi:{id}`; null berarti seluruh universitas. */
export type Filter = { id_periode: number | null; unit: string | null };

export function filterDariUrl(params: URLSearchParams, opsi: OpsiFilter): Filter {
   const periode = Number(params.get("periode"));
   const unit = params.get("unit");
   const daftarUnit = opsi.fakultas.flatMap((item) => [`fakultas:${item.id}`, ...item.program_studi.map((prodi) => `prodi:${prodi.id}`)]);

   return {
      id_periode: opsi.periode.some((item) => item.id_periode === periode) ? periode : opsi.default_id_periode,
      unit: unit && daftarUnit.includes(unit) ? unit : null,
   };
}

export function namaUnit(opsi: OpsiFilter, unit: string | null) {
   const [jenis, id] = unit?.split(":") ?? [];
   const daftar = jenis === "prodi" ? opsi.fakultas.flatMap((item) => item.program_studi) : opsi.fakultas;
   return daftar.find((item) => item.id === id)?.nama ?? null;
}

export function paramsDashboard({ id_periode, unit }: Filter) {
   const [jenis, id] = unit?.split(":") ?? [];
   return {
      id_periode,
      id_fakultas: jenis === "fakultas" ? id : undefined,
      id_program_studi: jenis === "prodi" ? id : undefined,
   };
}

const angka = new Intl.NumberFormat("id-ID");
const persen = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 1 });

export const formatAngka = (nilai: number) => angka.format(nilai);

export const formatDesimal = (nilai: number | null, digit = 2) =>
   nilai === null ? "—" : new Intl.NumberFormat("id-ID", { minimumFractionDigits: digit, maximumFractionDigits: digit }).format(nilai);

/** Dibulatkan satu desimal: 8,6 semester menjadi 4,3 tahun. */
export const semesterKeTahun = (semester: number | null) => (semester === null ? null : Math.round(semester * 5) / 10);

export function formatTahun(semester: number | null) {
   const tahun = semesterKeTahun(semester);
   return tahun === null ? "—" : angka.format(tahun);
}

export function formatPersen(jumlah: number, total: number) {
   if (total <= 0) return "—";
   const nilai = (jumlah / total) * 100;
   if (nilai > 0 && nilai < 0.1) return "<0,1%";
   if (nilai < 100 && nilai > 99.9) return ">99,9%";
   return `${persen.format(nilai)}%`;
}

const rupiahRingkas = new Intl.NumberFormat("id-ID", { notation: "compact", maximumFractionDigits: 1 });

/** Contoh: Rp 92,4 M (miliar). */
export const formatRupiahRingkas = (nilai: number) => `Rp ${rupiahRingkas.format(nilai)}`;

/** Sumbu dari 0 sampai kelipatan `langkah` terdekat di atas nilai terbesar. */
export function skalaSumbu(nilai: number[], langkah: number) {
   const jumlahLangkah = Math.max(1, Math.ceil(Math.max(0, ...nilai) / langkah));
   return { min: 0, max: jumlahLangkah * langkah, tickAmount: jumlahLangkah };
}

/** Pembagi semua persentase penerimaan. */
export const totalCalon = ({ peminat, pendaftar }: Pick<TahapPenerimaan, "peminat" | "pendaftar">) => peminat + pendaftar;

/** "2026/2027 Ganjil" menjadi "2026 Ganjil". */
export const ringkasPeriode = (nama: string) => nama.replace(/^(\d{4})\/\d{4}/, "$1");

/** Persentase bulat terhadap nilai sebelumnya; null bila tidak ada pembanding. */
export const hitungPerubahan = (nilai: number, lalu: number) => (lalu > 0 ? Math.round(((nilai - lalu) / lalu) * 100) : null);

const URUTAN_STATUS = ["A", "N", "U", "C", "M", "G"];

/** Urutan tetap supaya posisi dan warna status tidak berganti saat filter berubah. */
export function urutkanStatus<T extends { id: string }>(status: T[]): T[] {
   const posisi = (id: string) => (URUTAN_STATUS.includes(id) ? URUTAN_STATUS.indexOf(id) : URUTAN_STATUS.length);
   return [...status].sort((a, b) => posisi(a.id) - posisi(b.id));
}

/** Ambang sementara: SIAKAD belum menyimpan batas minimal kehadiran maupun realisasi sesi. Dibulatkan seperti `formatPersen` agar warna cocok dengan angkanya. */
export function tingkatCapaian(nilai: number, total: number): "baik" | "cukup" | "rendah" {
   const persen = Math.round((nilai / total) * 1000) / 10;
   if (persen >= 85) return "baik";
   return persen >= 75 ? "cukup" : "rendah";
}

export const formatTanggal = (tanggal: string) =>
   new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(tanggal));

/** Peringkat skema lama (A, B, C) disejajarkan levelnya, tetapi tetap ditulis dengan nama aslinya. */
const LEVEL_PERINGKAT: Record<string, number> = { Unggul: 3, A: 3, "Baik Sekali": 2, B: 2, Baik: 1, C: 1, Minimum: 1 };
const PERINGKAT_BAKU = ["Unggul", "Baik Sekali", "Baik"];

/** Level sinyal perguruan tinggi: 0 bila peringkatnya belum diisi atau masa berlakunya sudah lewat. Tanggal dalam bentuk YYYY-MM-DD. */
export function levelPerguruanTinggi(pt: Dashboard["akreditasi"]["perguruan_tinggi"], hariIni: string) {
   if (!pt?.peringkat || (pt.tanggal_berakhir && pt.tanggal_berakhir.slice(0, 10) < hariIni)) return 0;
   return LEVEL_PERINGKAT[pt.peringkat] ?? 0;
}

const namaPeringkatLama = (peringkat: string) => `${peringkat} (peringkat lama)`;

/** Ketiga peringkat baku selalu tampil walau nol; peringkat lain hanya bila ada prodinya. Level 0 berarti tidak berlaku. */
export function susunTingkatAkreditasi({ per_peringkat, kedaluwarsa, belum_diisi }: Dashboard["akreditasi"]) {
   const jumlah = new Map(per_peringkat.map((item) => [item.peringkat, item.jumlah]));
   const lain = per_peringkat.filter(({ peringkat }) => !PERINGKAT_BAKU.includes(peringkat));

   return [
      ...PERINGKAT_BAKU.map((nama) => ({ nama, jumlah: jumlah.get(nama) ?? 0, level: LEVEL_PERINGKAT[nama] })),
      ...lain.map((item) => ({
         nama: namaPeringkatLama(item.peringkat),
         jumlah: item.jumlah,
         level: LEVEL_PERINGKAT[item.peringkat] ?? 1,
      })),
      { nama: "Kedaluwarsa", jumlah: kedaluwarsa, level: 0 },
      ...(belum_diisi > 0 ? [{ nama: "Belum diisi", jumlah: belum_diisi, level: 0 }] : []),
   ];
}

/** Nama kelompok prodi, sama dengan `nama` pada `susunTingkatAkreditasi`. */
export function kelompokAkreditasi({ peringkat, kondisi }: Pick<Dashboard["akreditasi"]["per_prodi"][number], "peringkat" | "kondisi">) {
   if (kondisi === "kedaluwarsa") return "Kedaluwarsa";
   if (!peringkat) return "Belum diisi";
   return PERINGKAT_BAKU.includes(peringkat) ? peringkat : namaPeringkatLama(peringkat);
}

export type Peringatan = { id: string; tingkat: "penting" | "info"; pesan: string; prodi?: ProdiBerakhir[] };

export function susunPeringatan({ periode, akreditasi }: Dashboard): Peringatan[] {
   const daftar: Peringatan[] = [];

   if (akreditasi.berakhir.length > 0) {
      daftar.push({
         id: "akreditasi-berakhir",
         tingkat: "penting",
         pesan: `Akreditasi ${formatAngka(akreditasi.berakhir.length)} prodi sudah lewat masa berlakunya`,
         prodi: akreditasi.berakhir,
      });
   }
   if (akreditasi.segera_berakhir.length > 0) {
      daftar.push({
         id: "akreditasi-segera",
         tingkat: "penting",
         pesan: `Akreditasi ${formatAngka(akreditasi.segera_berakhir.length)} prodi berakhir dalam 12 bulan`,
         prodi: akreditasi.segera_berakhir,
      });
   }
   if (akreditasi.belum_diisi > 0) {
      daftar.push({
         id: "akreditasi-kosong",
         tingkat: "info",
         pesan: `Peringkat akreditasi ${formatAngka(akreditasi.belum_diisi)} dari ${formatAngka(akreditasi.total)} prodi aktif belum diisi di SIAKAD`,
      });
   }
   if (periode.status === "berjalan") {
      daftar.push({ id: "periode", tingkat: "info", pesan: `Periode ${periode.nama} masih berjalan, angkanya masih bisa berubah` });
   }
   if (periode.status === "belum_mulai") {
      daftar.push({ id: "periode", tingkat: "info", pesan: `Perkuliahan periode ${periode.nama} belum dimulai` });
   }

   return daftar;
}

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

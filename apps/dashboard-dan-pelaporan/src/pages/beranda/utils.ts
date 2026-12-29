export const endpoint = "/beranda";

export type OpsiFilter = {
   periode: { id_periode: number; nama: string }[];
   default_id_periode: number | null;
   fakultas: { id: string; nama: string; program_studi: { id: string; nama: string }[] }[];
};

type ProdiBerakhir = { nama: string; tanggal: string };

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
      /** `status` berisi jumlah per id status; status tanpa mahasiswa tidak dicantumkan. */
      per_prodi: { id: string; nama: string; total: number; status: Record<string, number> }[];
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
         peringkat: string | null;
         tanggal: string | null;
         kondisi: "kedaluwarsa" | "segera_berakhir" | "belum_diisi" | "berlaku";
      }[];
   };
   penerimaan: {
      pendaftar: number;
      diterima: number;
      daftar_ulang: number;
      nim: number;
      periode_terakhir: { id_periode: number; nama: string } | null;
   };
   dosen: { dosen: number; kelas: number; rasio_mahasiswa: number | null };
   lulusan: {
      jumlah: number;
      per_jenjang: {
         jenjang: string;
         jumlah: number;
         rerata_ipk: number | null;
         rerata_masa_studi: number | null;
         batas_masa_studi: number;
         tepat_waktu: number;
         terhitung: number;
      }[];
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

export function formatPersen(jumlah: number, total: number) {
   if (total <= 0) return "—";
   const nilai = (jumlah / total) * 100;
   if (nilai > 0 && nilai < 0.1) return "<0,1%";
   if (nilai < 100 && nilai > 99.9) return ">99,9%";
   return `${persen.format(nilai)}%`;
}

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

export const formatTanggalPanjang = (tanggal: string) =>
   new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(tanggal));

/** Peringkat skema lama (A, B, C) disejajarkan levelnya, tetapi tetap ditulis dengan nama aslinya. */
const LEVEL_PERINGKAT: Record<string, number> = { Unggul: 3, A: 3, "Baik Sekali": 2, B: 2, Baik: 1, C: 1, Minimum: 1 };
const PERINGKAT_BAKU = ["Unggul", "Baik Sekali", "Baik"];

/** Level sinyal perguruan tinggi: 0 bila peringkatnya belum diisi atau masa berlakunya sudah lewat. Tanggal dalam bentuk YYYY-MM-DD. */
export function levelPerguruanTinggi(pt: Dashboard["akreditasi"]["perguruan_tinggi"], hariIni: string) {
   if (!pt?.peringkat || (pt.tanggal_berakhir && pt.tanggal_berakhir.slice(0, 10) < hariIni)) return 0;
   return LEVEL_PERINGKAT[pt.peringkat] ?? 0;
}

/** Ketiga peringkat baku selalu tampil walau nol; peringkat lain hanya bila ada prodinya. Level 0 berarti tidak berlaku. */
export function susunTingkatAkreditasi({ per_peringkat, kedaluwarsa, belum_diisi }: Dashboard["akreditasi"]) {
   const jumlah = new Map(per_peringkat.map((item) => [item.peringkat, item.jumlah]));
   const lain = per_peringkat.filter(({ peringkat }) => !PERINGKAT_BAKU.includes(peringkat));

   return [
      ...PERINGKAT_BAKU.map((nama) => ({ nama, jumlah: jumlah.get(nama) ?? 0, level: LEVEL_PERINGKAT[nama] })),
      ...lain.map((item) => ({
         nama: `${item.peringkat} (peringkat lama)`,
         jumlah: item.jumlah,
         level: LEVEL_PERINGKAT[item.peringkat] ?? 1,
      })),
      { nama: "Kedaluwarsa", jumlah: kedaluwarsa, level: 0 },
      ...(belum_diisi > 0 ? [{ nama: "Belum diisi", jumlah: belum_diisi, level: 0 }] : []),
   ];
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

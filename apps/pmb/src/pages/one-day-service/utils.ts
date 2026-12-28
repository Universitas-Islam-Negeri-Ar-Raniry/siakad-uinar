import type { ReactNode } from "react";

export const endpoint = "/one-day-service";
export const URL_PEMINAT = `${endpoint}/peminat`;
export const URL_RINGKASAN = `${endpoint}/ringkasan`;

export const TAB_ODS = ["peminat", "pendaftar", "peserta-seleksi", "daftar-ulang"] as const;
export type TabOds = (typeof TAB_ODS)[number];

export const LABEL_TAB: Record<TabOds, string> = {
   peminat: "Calon Peminat",
   pendaftar: "Pendaftar",
   "peserta-seleksi": "Peserta Seleksi",
   "daftar-ulang": "Daftar Ulang",
};

/** Tab aktif dari hash URL (`#peserta-seleksi`), pola sama dengan beranda; nilai tak dikenal → `peminat`. */
export const tabDariUrl = (hash: string): TabOds => {
   const nilai = hash.replace(/^#/, "");
   return (TAB_ODS as readonly string[]).includes(nilai) ? (nilai as TabOds) : "peminat";
};

export type ParamsOds = { search: string; id_periode_pendaftaran: string };
export type OptionItem = { value: string; label: string };
export type OpsiOds = { periode: (OptionItem & { periode_akademik: string })[]; prodi: OptionItem[] };

/** Filter tabel calon peminat; `id_program_studi` berisi beberapa id dipisah koma, tanggal berformat `YYYY-MM-DD`. */
export const defaultParamsPeminat = {
   search: "",
   id_program_studi: "",
   sudah_dihubungi: "",
   status_akun: "",
   tanggal_dari: "",
   tanggal_sampai: "",
};
export type ParamsPeminat = typeof defaultParamsPeminat;

/** Judul halaman; nama periode hanya ditulis bila semua periode yang tampil berasal dari satu periode akademik. */
export const judulHalaman = (periode: OpsiOds["periode"], idTerpilih: string): string => {
   const nama = new Set(periode.filter((p) => !idTerpilih || p.value === idTerpilih).map((p) => p.periode_akademik));
   return nama.size === 1 ? `Calon Peminat Periode ${[...nama][0]}` : "Calon Peminat";
};

/** Nomor halaman (mulai 0) yang ditampilkan: paling banyak 5, berpusat di halaman aktif. */
export const nomorHalaman = (aktif: number, jumlah: number): number[] => {
   const awal = Math.max(0, Math.min(aktif - 2, jumlah - 5));
   return Array.from({ length: Math.min(5, jumlah) }, (_, i) => awal + i);
};

/** Props setiap tab: params bersama dan pembentuk filter (filter bersama + filter khusus tab). */
export type PropsTabOds = { params: ParamsOds; filter: (tambahan?: ReactNode) => ReactNode };

/** Nomor handphone Indonesia ke format internasional tanpa `+` untuk wa.me; `null` bila kosong atau terlalu pendek. */
export const nomorWhatsApp = (nomor?: string | null): string | null => {
   const digit = (nomor ?? "").replace(/\D/g, "");
   const normal = digit.startsWith("0") ? `62${digit.slice(1)}` : digit.startsWith("8") ? `62${digit}` : digit;
   return normal.length < 10 ? null : normal;
};

export const tautanWhatsApp = (nomor: string | null | undefined, nama: string): string | null => {
   const wa = nomorWhatsApp(nomor);
   if (!wa) return null;
   return `https://wa.me/${wa}?text=${encodeURIComponent(`Assalamu'alaikum ${nama}, kami dari panitia PMB UIN Ar-Raniry.`)}`;
};

type IyaTidak = "IYA" | "TIDAK";

type BarisDasar = {
   id: string;
   kode_pendaftar: string;
   nama_mahasiswa: string;
   handphone: string | null;
   telepon: string | null;
   email: string | null;
   periode: string;
};

export type SumberPendaftar = "PORTAL" | "ADMIN" | "IMPORT" | "LAINNYA";
export const LABEL_SUMBER: Record<SumberPendaftar, string> = {
   PORTAL: "Portal PMB",
   ADMIN: "Admin PMB",
   IMPORT: "Import Excel",
   LAINNYA: "Lainnya",
};

export type PeminatRow = BarisDasar & {
   tanggal_daftar: string;
   aktif: IyaTidak;
   status_bayar_formulir: IyaTidak;
   sudah_dihubungi: IyaTidak;
   sumber: SumberPendaftar;
   pilihan_prodi: { pilihan_ke: number; nama: string }[];
};

export type StatusVerifikasiPendaftar = "BELUM_FINALISASI" | "PERLU_VERIFIKASI" | "MENUNGGU_PERBAIKAN" | "TERVERIFIKASI";

export type PendaftarOdsRow = BarisDasar & {
   tanggal_daftar: string;
   finalisasi_data: IyaTidak;
   status_verifikasi: StatusVerifikasiPendaftar;
};

export type TahapanPeserta = {
   id_jadwal: string;
   nama: string;
   bernilai: boolean;
   wajib: boolean;
   hadir: boolean | null;
   nilai: number | null;
};
export type StatusSeleksi = "BELUM_ADA_JADWAL" | "BELUM_DIISI" | "SEBAGIAN" | "LENGKAP";

export type PesertaSeleksiRow = BarisDasar & {
   jenis_program: string;
   terkunci: boolean;
   status_seleksi: StatusSeleksi;
   tahapan: TahapanPeserta[];
};

export type DaftarUlangOdsRow = BarisDasar & {
   prodi: string;
   dikonfirmasi_pada: string | null;
   status: "BELUM" | "MENUNGGU_PEMBAYARAN" | "LUNAS";
   nim: string | null;
};

/** Isian dialog nilai per tahapan; `hadir = null` berarti belum diisi (tidak dikirim). */
export type IsianTahapan = { hadir: boolean | null; nilai: string };

export const isianAwal = (t: TahapanPeserta): IsianTahapan => ({ hadir: t.hadir, nilai: t.nilai === null ? "" : String(t.nilai) });

export const galatNilai = (nilai: string): string | null => {
   if (nilai.trim() === "") return null;
   const angka = Number(nilai);
   return Number.isFinite(angka) && angka >= 0 && angka <= 100 ? null : "Nilai harus 0–100.";
};

export type BarisSimpanNilai = { id_jadwal: string; hadir: "IYA" | "TIDAK"; nilai: number | null };

/** Tahapan yang perlu disimpan: sudah diisi dan berbeda dari data tersimpan. Tidak hadir atau tahapan tanpa nilai → nilai null. */
export const perubahanNilai = (tahapan: TahapanPeserta[], isian: Record<string, IsianTahapan>): BarisSimpanNilai[] =>
   tahapan.flatMap((t) => {
      const i = isian[t.id_jadwal];
      if (!i || i.hadir === null) return [];
      const nilai = i.hadir && t.bernilai && i.nilai.trim() !== "" ? Number(i.nilai) : null;
      if (i.hadir === t.hadir && nilai === t.nilai) return [];
      return [{ id_jadwal: t.id_jadwal, hadir: i.hadir ? "IYA" : "TIDAK", nilai }];
   });

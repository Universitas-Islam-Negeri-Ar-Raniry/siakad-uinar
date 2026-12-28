import { alasanTolakSeleksi } from "../../klaim-nasional/aturan";
import type { Usulan } from "../aturan";

export const STATUS_REKOMENDASI = ["SUDAH", "BELUM", "BEDA_SARAN"] as const;
export type StatusRekomendasi = (typeof STATUS_REKOMENDASI)[number];

export const LABEL_STATUS_REKOMENDASI: Record<StatusRekomendasi, string> = {
   SUDAH: "Sudah direkomendasikan",
   BELUM: "Belum direkomendasikan",
   BEDA_SARAN: "Berbeda dari saran sistem",
};

export const TTL_REKOMENDASI = 60;

type IyaTidak = "IYA" | "TIDAK" | null;
export type PilihanTersimpan = { id: string; pilihan_ke: number; id_program_studi: string; nama: string; rekomendasi: IyaTidak };

export type BarisRekomendasi = {
   id_pendaftar: string;
   kode: string;
   nama: string;
   nilai_akhir: number | null;
   peringkat: number | null;
   alasan: string | null;
   /** `kuota` = kuota prodi pada jenis program ini; `null` bila belum diisi atau prodi tidak dibuka. */
   pilihan: { pilihan_ke: number; id_program_studi: string; nama: string; kuota: number | null }[];
   saran: string | null;
   rekomendasi: string | null;
   diterima: string | null;
} & LingkupBaris;

/** Jenis program periode asal baris; daftar bisa memuat banyak jenis program sekaligus. */
export type LingkupBaris = { id_jenis_program_periode_pendaftaran: string; id_periode_pendaftaran: string; jenis_program: string; terkunci: boolean };

export type FilterRekomendasi = { id_program_studi?: string; status?: StatusRekomendasi; search?: string };
export type RingkasanRekomendasi = { peserta: number; sudah: number; belum: number; beda_saran: number };

/** Prodi yang direkomendasikan: pilihan `IYA` dengan urutan terkecil (seharusnya hanya ada satu). */
export const rekomendasiTersimpan = (pilihan: PilihanTersimpan[]): string | null =>
   [...pilihan].sort((a, b) => a.pilihan_ke - b.pilihan_ke).find((p) => p.rekomendasi === "IYA")?.id_program_studi ?? null;

/**
 * Nilai kolom `rekomendasi` tiap pilihan: `IYA` hanya di satu pilihan, yaitu prodi itu dengan `pilihan_ke` terkecil
 * (data lama bisa memuat prodi yang sama dua kali). Urutan hasil mengikuti urutan masukan.
 */
export const rekomendasiKePilihan = (pilihan: { id: string; pilihan_ke: number; id_program_studi: string }[], id_program_studi: string | null) => {
   const iya =
      id_program_studi === null
         ? undefined
         : [...pilihan].sort((a, b) => a.pilihan_ke - b.pilihan_ke).find((p) => p.id_program_studi === id_program_studi)?.id;
   return pilihan.map((p) => ({ id: p.id, rekomendasi: p.id === iya ? ("IYA" as const) : ("TIDAK" as const) }));
};

export const PESAN_TERKUNCI = "Rekomendasi terkunci karena kelulusan sudah diumumkan.";

/** Alasan rekomendasi tidak boleh diubah: kelulusan sudah diumumkan atau periode khusus klaim (tanpa seleksi). */
export const alasanKunciRekomendasi = (a: { terkunci: boolean; khusus_klaim: string | null | undefined }): string | null =>
   a.terkunci ? PESAN_TERKUNCI : alasanTolakSeleksi({ khusus_klaim: a.khusus_klaim });

export const barisRekomendasi = (
   u: Usulan,
   p: { kode_pendaftar: string | null; nama_mahasiswa: string; pilihan: (PilihanTersimpan & { status_lulus: "DITERIMA" | "DITOLAK" | null; kuota: number | null })[] },
   { saranAktif, ...lingkup }: LingkupBaris & { saranAktif: boolean },
): BarisRekomendasi => {
   const pilihan = [...p.pilihan].sort((a, b) => a.pilihan_ke - b.pilihan_ke);
   return {
      id_pendaftar: u.id_pendaftar,
      kode: p.kode_pendaftar ?? "",
      nama: p.nama_mahasiswa,
      nilai_akhir: u.nilai_akhir,
      peringkat: u.peringkat,
      alasan: u.alasan,
      pilihan: pilihan.map(({ pilihan_ke, id_program_studi, nama, kuota }) => ({ pilihan_ke, id_program_studi, nama, kuota })),
      saran: saranAktif ? u.id_program_studi : null,
      rekomendasi: rekomendasiTersimpan(pilihan),
      diterima: pilihan.find((x) => x.status_lulus === "DITERIMA")?.id_program_studi ?? null,
      ...lingkup,
   };
};

const bedaSaran = (r: Pick<BarisRekomendasi, "rekomendasi" | "saran">) => r.rekomendasi !== null && r.saran !== null && r.rekomendasi !== r.saran;

/** Urut peringkat naik (tanpa peringkat di akhir), lalu kode pendaftar naik. */
export const urutkanBaris = (rows: BarisRekomendasi[]): BarisRekomendasi[] =>
   [...rows].sort((a, b) => {
      if (a.peringkat !== b.peringkat) {
         if (a.peringkat === null) return 1;
         if (b.peringkat === null) return -1;
         return a.peringkat - b.peringkat;
      }
      return a.kode.localeCompare(b.kode, undefined, { numeric: true });
   });

export const saringBaris = (rows: BarisRekomendasi[], f: FilterRekomendasi): BarisRekomendasi[] => {
   const cari = f.search?.trim().toLowerCase();
   return rows.filter((r) => {
      if (f.id_program_studi !== undefined && !r.pilihan.some((p) => p.id_program_studi === f.id_program_studi)) return false;
      if (f.status === "SUDAH" && r.rekomendasi === null) return false;
      if (f.status === "BELUM" && r.rekomendasi !== null) return false;
      if (f.status === "BEDA_SARAN" && !bedaSaran(r)) return false;
      if (cari && !r.nama.toLowerCase().includes(cari) && !r.kode.toLowerCase().includes(cari)) return false;
      return true;
   });
};

export const ringkasRekomendasi = (rows: BarisRekomendasi[]): RingkasanRekomendasi => {
   const sudah = rows.filter((r) => r.rekomendasi !== null).length;
   return { peserta: rows.length, sudah, belum: rows.length - sudah, beda_saran: rows.filter(bedaSaran).length };
};

export const rekomendasiPerProdi = (rows: BarisRekomendasi[]): Map<string, number> => {
   const jumlah = new Map<string, number>();
   for (const r of rows) if (r.rekomendasi !== null) jumlah.set(r.rekomendasi, (jumlah.get(r.rekomendasi) ?? 0) + 1);
   return jumlah;
};

export const alasanTolakRekomendasi = (a: { pilihan: string[]; dibuka: string[]; id_program_studi: string | null }): string | null => {
   if (a.id_program_studi === null) return null;
   if (!a.pilihan.includes(a.id_program_studi)) return "Prodi bukan pilihan pendaftar.";
   if (!a.dibuka.includes(a.id_program_studi)) return "Prodi tidak dibuka pada jenis program ini.";
   return null;
};

/**
 * Pendaftar yang rekomendasinya diganti dengan saran sistem. Tanpa `timpa` hanya yang belum punya rekomendasi dan
 * punya saran; dengan `timpa` semua yang berbeda dari saran, termasuk yang sarannya kosong (rekomendasi dikosongkan).
 */
export const targetTerapkanSaran = (rows: Pick<BarisRekomendasi, "id_pendaftar" | "saran" | "rekomendasi">[], timpa: boolean) =>
   rows
      .filter((r) => r.saran !== r.rekomendasi && (timpa || (r.rekomendasi === null && r.saran !== null)))
      .map((r) => ({ id_pendaftar: r.id_pendaftar, id_program_studi: r.saran }));

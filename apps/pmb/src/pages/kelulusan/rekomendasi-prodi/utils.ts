import type { Dispatch, SetStateAction } from "react";
import type { OptionItem } from "../registrasi-ulang/utils";

export type { OptionItem };

export const endpoint = "/kelulusan/rekomendasi-prodi";
export const ringkasanEndpoint = "/kelulusan/rekomendasi-prodi/ringkasan";

export type StatusRekomendasi = "SUDAH" | "BELUM" | "BEDA_SARAN";

export const LABEL_STATUS_REKOMENDASI: Record<StatusRekomendasi, string> = {
   SUDAH: "Sudah direkomendasikan",
   BELUM: "Belum direkomendasikan",
   BEDA_SARAN: "Berbeda dari saran sistem",
};

export const optionsStatus: OptionItem[] = Object.entries(LABEL_STATUS_REKOMENDASI).map(([value, label]) => ({ value, label }));

export type BarisRekomendasi = {
   id_pendaftar: string;
   kode: string;
   nama: string;
   nilai_akhir: number | null;
   peringkat: number | null;
   alasan: string | null;
   /** `kuota` = kuota prodi pada jenis program pendaftar; `null` bila belum diisi. */
   pilihan: PilihanBaris[];
   saran: string | null;
   rekomendasi: string | null;
   diterima: string | null;
   /** Jenis program periode asal baris; tanpa filter, daftar memuat banyak jenis program. */
   id_jenis_program_periode_pendaftaran: string;
   id_periode_pendaftaran: string;
   jenis_program: string;
   /** Diumumkan atau periode khusus klaim: rekomendasi baris ini tidak bisa diubah. */
   terkunci: boolean;
};

export type PilihanBaris = { pilihan_ke: number; id_program_studi: string; nama: string; kuota: number | null };

export const teksKuota = (kuota: number | null): string => (kuota === null ? "kuota belum diisi" : `kuota ${kuota}`);

export type ProdiRekomendasi = { id_program_studi: string; nama: string; kuota: number | null; direkomendasikan: number };

/** Rincian satu jenis program; hanya ada bila periode dan jenis program dipilih. */
export type LingkupJenisProgram = {
   id_jenis_program_periode_pendaftaran: string;
   jenis_program: string;
   terkunci: boolean;
   /** Alasan hanya-baca (diumumkan atau periode khusus klaim); `null` = boleh diubah. */
   alasan_kunci: string | null;
   ditetapkan: { pada: string; oleh: string | null } | null;
   kuota_kosong: string[];
   tanpa_tahapan: boolean;
   prodi: ProdiRekomendasi[];
};

export type RingkasanRekomendasi = { peserta: number; sudah: number; belum: number; beda_saran: number; lingkup: LingkupJenisProgram | null };

export const defaultParams = { id_periode_pendaftaran: "", id_jenis_program: "", id_program_studi: "", status: "", search: "" };

export type Params = typeof defaultParams;

export interface FilterParams {
   params: Params;
   search: string;
   handleSearch: () => void;
   setSearch: Dispatch<SetStateAction<string>>;
   setParams: Dispatch<SetStateAction<Params>>;
}

/** Periode dan jenis program sama-sama dipilih: rincian kuota dan "Terapkan saran" tersedia. */
export const siapMuat = (p: Params): boolean => p.id_periode_pendaftaran !== "" && p.id_jenis_program !== "";

export const paramsRingkasan = ({ id_periode_pendaftaran, id_jenis_program }: Params) => ({ id_periode_pendaftaran, id_jenis_program });

export const opsiProdiJenisProgram = (r: LingkupJenisProgram | null | undefined): OptionItem[] =>
   (r?.prodi ?? []).map((p) => ({ value: String(p.id_program_studi), label: p.nama }));

export const NILAI_TANPA = "__tanpa__";

export const opsiRekomendasi = (b: BarisRekomendasi): OptionItem[] => [
   ...b.pilihan.map((p) => ({ value: String(p.id_program_studi), label: `${p.pilihan_ke}. ${p.nama} (${teksKuota(p.kuota)})` })),
   { value: NILAI_TANPA, label: "Tanpa rekomendasi" },
];

export const nilaiRekomendasi = (value: string): string | null => (value === NILAI_TANPA ? null : value);

/** Kuota dikurangi jumlah rekomendasi; negatif berarti rekomendasi melebihi kuota. */
export const sisaKuota = (p: ProdiRekomendasi): number | null => (p.kuota === null ? null : p.kuota - p.direkomendasikan);

type GalatApi = { message?: string; errors?: Record<string, string> } | null | undefined;

/** Pesan galat API: galat field didahulukan karena "Validasi gagal" saja tidak menjelaskan apa-apa. */
export const pesanGalat = (e: unknown): string => {
   const g = e as GalatApi;
   return Object.values(g?.errors ?? {})[0] ?? g?.message ?? "Permintaan gagal.";
};

/** Tab Kelulusan periode memakai rekomendasi sebagai keputusan awal, jadi ikut dimuat ulang setelah rekomendasi berubah. */
const KUNCI_TERKAIT = [endpoint, "/pengaturan/periode-pendaftaran/kelulusan"];

export const perluMuatUlang = (kunci: string): boolean => KUNCI_TERKAIT.some((k) => kunci.startsWith(k));

/** Nilai Select: nilai yang sedang disimpan (`undefined` = tidak ada) didahulukan agar tidak melompat ke nilai lama. */
export const nilaiTampil = (b: BarisRekomendasi, menunggu: string | null | undefined): string => String((menunggu === undefined ? b.rekomendasi : menunggu) ?? NILAI_TANPA);

/** Selama ringkasan belum ada, perubahan ditahan karena status kunci belum diketahui. */
export const halamanTerkunci = (r: Pick<LingkupJenisProgram, "alasan_kunci"> | undefined): boolean => !r || r.alasan_kunci !== null;

/** "Terapkan saran" hanya untuk satu jenis program yang tidak terkunci, kuotanya lengkap, dan punya tahapan bernilai. */
export const saranBisaDiterapkan = (l: Pick<LingkupJenisProgram, "alasan_kunci" | "kuota_kosong" | "tanpa_tahapan"> | null | undefined): boolean =>
   !!l && !halamanTerkunci(l) && l.kuota_kosong.length === 0 && !l.tanpa_tahapan;

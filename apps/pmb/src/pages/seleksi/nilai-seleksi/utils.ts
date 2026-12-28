import type { Dispatch, SetStateAction } from "react";

export { opsiJenisProgram, opsiPeriode, opsiProdi, type FormOptions, type OptionItem } from "../../kelulusan/registrasi-ulang/utils";

export const endpoint = "/seleksi/nilai-seleksi";
export const ringkasanEndpoint = "/seleksi/nilai-seleksi/ringkasan";

export type StatusNilai = "LENGKAP" | "BELUM_LENGKAP" | "TIDAK_HADIR" | "TANPA_TAHAPAN";

export const LABEL_STATUS_NILAI: Record<StatusNilai, string> = {
   LENGKAP: "Lengkap",
   BELUM_LENGKAP: "Belum lengkap",
   TIDAK_HADIR: "Tidak hadir tahapan wajib",
   TANPA_TAHAPAN: "Tanpa tahapan bernilai",
};

/** `hadir: null` = belum ada baris nilai (dianggap hadir). */
export type RincianTahapan = { nama: string; bernilai: boolean; persentase: number; wajib: boolean; hadir: boolean | null; nilai: number | null };

type Nama = { nama: string } | null;

export type NilaiSeleksiRow = {
   id: string;
   kode_pendaftar: string;
   nama_mahasiswa: string;
   periode_pendaftaran: { periode: Nama; gelombang: Nama; jalur_pendaftaran: Nama };
   jenis_program: { nama: string } | null;
   pilihan: { pilihan_ke: number; prodi: string }[];
   tahapan: RincianTahapan[];
   nilai_akhir: number | null;
   status: StatusNilai;
   alasan: string | null;
};

export type RingkasanNilai = { peserta: number; lengkap: number; belum_lengkap: number; tidak_hadir: number; tanpa_tahapan: number };

export const defaultParams = { id_periode_pendaftaran: "", id_jenis_program: "", id_program_studi: "", search: "" };

export type Params = typeof defaultParams;

export interface FilterParams {
   params: Params;
   search: string;
   handleSearch: () => void;
   setSearch: Dispatch<SetStateAction<string>>;
   setParams: Dispatch<SetStateAction<Params>>;
}

/** Ringkasan dihitung per cakupan saja, tidak ikut pencarian. */
export const paramsRingkasan = ({ id_periode_pendaftaran, id_jenis_program, id_program_studi }: Params) => ({
   id_periode_pendaftaran,
   id_jenis_program,
   id_program_studi,
});

/** Nilai dua desimal dengan koma (format Indonesia). */
export const formatNilai = (n: number): string => n.toLocaleString("id-ID", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const teksNilai = (r: RincianTahapan): string => {
   if (r.hadir === false) return "Tidak hadir";
   if (!r.bernilai) return "Hadir";
   return r.nilai === null ? "—" : formatNilai(r.nilai);
};

import type { Dispatch, SetStateAction } from "react";

export const endpoint = "/seleksi/pengisian-nilai";
export const ringkasanEndpoint = "/seleksi/pengisian-nilai/ringkasan";

export type StatusPengisian = "BELUM_LENGKAP" | "LENGKAP" | "TANPA_PESERTA" | "TERKUNCI";

/** Sama dengan label backend (`seleksi/pengisian-nilai/aturan.ts`). */
export const LABEL_STATUS_PENGISIAN: Record<StatusPengisian, string> = {
   BELUM_LENGKAP: "Belum lengkap",
   LENGKAP: "Lengkap",
   TANPA_PESERTA: "Tanpa peserta",
   TERKUNCI: "Terkunci",
};

export type Progres = { peserta: number; dinilai: number; tidak_hadir: number; belum_diisi: number; persen: number; status: StatusPengisian };

type Nama = { nama: string } | null;

export type PengisianNilaiRow = {
   id: string;
   id_periode_pendaftaran: string;
   periode_pendaftaran: { id: string; status: string; tanggal_mulai: string; tanggal_berakhir: string; periode: Nama; gelombang: Nama; jalur_pendaftaran: Nama };
   tahapan: { kode: string; nama: string; urutan: number };
   kelulusan: "nilai" | "langsung" | "kelengkapan";
   wajib: boolean;
   jenis_program: { kode: string; nama: string } | null;
   tanggal_mulai: string;
   tanggal_selesai: string;
   jam_mulai: string;
   jam_selesai: string;
   progres: Progres;
};

export type RingkasanPengisian = { jadwal: number; belum_lengkap: number; lengkap: number; tanpa_peserta: number; terkunci: number };

export const defaultParams = { id_periode_pendaftaran: "", id_jenis_program_periode_pendaftaran: "", id_jenis_seleksi: "", status: "", search: "" };

export type Params = typeof defaultParams;

export interface FilterParams {
   params: Params;
   search: string;
   handleSearch: () => void;
   setSearch: Dispatch<SetStateAction<string>>;
   setParams: Dispatch<SetStateAction<Params>>;
}

/** Ringkasan dihitung per cakupan saja, tidak ikut status dan pencarian. */
export const paramsRingkasan = ({ id_periode_pendaftaran, id_jenis_program_periode_pendaftaran, id_jenis_seleksi }: Params) => ({
   id_periode_pendaftaran,
   id_jenis_program_periode_pendaftaran,
   id_jenis_seleksi,
});

/** Kartu ringkasan; `status` kosong = semua jadwal. */
export const STATUS_KARTU: { key: keyof RingkasanPengisian; status: StatusPengisian | ""; label: string }[] = [
   { key: "jadwal", status: "", label: "Jadwal" },
   { key: "belum_lengkap", status: "BELUM_LENGKAP", label: LABEL_STATUS_PENGISIAN.BELUM_LENGKAP },
   { key: "lengkap", status: "LENGKAP", label: LABEL_STATUS_PENGISIAN.LENGKAP },
   { key: "terkunci", status: "TERKUNCI", label: LABEL_STATUS_PENGISIAN.TERKUNCI },
   { key: "tanpa_peserta", status: "TANPA_PESERTA", label: LABEL_STATUS_PENGISIAN.TANPA_PESERTA },
];

/** Peserta tidak hadir juga dihitung terisi. */
export const teksProgres = (p: Progres): string => (p.peserta === 0 ? "Belum ada peserta" : `${p.dinilai + p.tidak_hadir}/${p.peserta} terisi`);

export const isiNilaiPath = (id: string) => `${endpoint}/${id}`;

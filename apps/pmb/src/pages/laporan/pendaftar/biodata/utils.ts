import { optionsFilterVerifikasiBerkas, type OptionItem } from "@/pages/pendaftar/utils";
import type { Dispatch, SetStateAction } from "react";

export const endpoint = "/laporan/pendaftar/biodata";

/** Tanggal berformat `YYYY-MM-DD`; semua kosong = tanpa filter. */
export const defaultParams = {
   id_periode: "",
   id_jalur_pendaftaran: "",
   id_gelombang: "",
   id_sistem_kuliah: "",
   status: "",
   id_jenis_seleksi: "",
   id_program_studi: "",
   tanggal_awal: "",
   tanggal_akhir: "",
};
export type Params = typeof defaultParams;

export type OpsiBiodata = Record<
   "periode" | "jalur_pendaftaran" | "gelombang" | "sistem_kuliah" | "jenis_seleksi" | "program_studi",
   OptionItem[]
> & { kolom_ekspor: { grup: string; kolom: OptionItem[] }[]; kolom_bawaan: string[] };

export interface FilterParams {
   params: Params;
   setParams: Dispatch<SetStateAction<Params>>;
}

/** Status akun, lalu tahap pemeriksaan berkas. */
export const OPSI_STATUS: OptionItem[] = [
   { value: "AKTIF", label: "Akun aktif" },
   { value: "TIDAK_AKTIF", label: "Akun tidak aktif" },
   ...optionsFilterVerifikasiBerkas,
];

export type BiodataRow = {
   id: string;
   foto_ada: boolean;
   kode_pendaftar: string;
   nama: string;
   periode: string;
   jalur: string;
   gelombang: string;
   sistem_kuliah: string;
   pilihan_prodi: { pilihan_ke: number; nama: string; lulus: boolean }[];
   jenis_kelamin: string;
   nik: string;
   nisn: string;
   handphone: string;
   email: string;
   alamat: string;
   kecamatan: string;
   kabupaten: string;
   provinsi: string;
   tanggal_daftar: string;
   /** Kosong bila daftar ulang belum lunas. */
   tanggal_daftar_ulang: string;
};

import { labelStatusVerifikasiBerkas, type StatusVerifikasiBerkas } from "@/pages/pendaftar/utils";
import type { Dispatch, SetStateAction } from "react";

export { opsiJenisProgram, opsiPeriode, type FormOptions, type OptionItem } from "../../kelulusan/registrasi-ulang/utils";
export { labelStatusVerifikasiBerkas, type StatusVerifikasiBerkas };

export const endpoint = "/seleksi/syarat-seleksi";
export const ringkasanEndpoint = "/seleksi/syarat-seleksi/ringkasan";

export type StatusBerkas = "MENUNGGU" | "VALID" | "TIDAK_VALID";

export const LABEL_STATUS_BERKAS: Record<StatusBerkas, string> = {
   MENUNGGU: "Menunggu verifikasi",
   VALID: "Valid",
   TIDAK_VALID: "Tidak valid",
};

export type JumlahBerkas = { syarat: number; wajib: number; valid: number; menunggu: number; tidak_valid: number; belum_diunggah: number };

type Nama = { nama: string } | null;

export type SyaratSeleksiRow = {
   id: string;
   kode_pendaftar: string;
   nama_mahasiswa: string;
   finalisasi_data: "IYA" | "TIDAK";
   periode_pendaftaran: { periode: Nama; gelombang: Nama; jalur_pendaftaran: Nama };
   jenis_program: { nama: string } | null;
   status: StatusVerifikasiBerkas;
   /** `null` = pas foto belum diunggah. */
   foto: StatusBerkas | null;
   berkas: JumlahBerkas;
};

export type RingkasanSyarat = { pendaftar: number; belum_finalisasi: number; perlu_verifikasi: number; menunggu_perbaikan: number; terverifikasi: number };

export const defaultParams = { id_periode_pendaftaran: "", id_jenis_program: "", status: "", search: "" };

export type Params = typeof defaultParams;

export interface FilterParams {
   params: Params;
   search: string;
   handleSearch: () => void;
   setSearch: Dispatch<SetStateAction<string>>;
   setParams: Dispatch<SetStateAction<Params>>;
}

/** Ringkasan dihitung per cakupan saja, tidak ikut status dan pencarian. */
export const paramsRingkasan = ({ id_periode_pendaftaran, id_jenis_program }: Params) => ({ id_periode_pendaftaran, id_jenis_program });

/** Kartu ringkasan; `status` kosong = semua pendaftar. */
export const STATUS_KARTU: { key: keyof RingkasanSyarat; status: StatusVerifikasiBerkas | ""; label: string }[] = [
   { key: "pendaftar", status: "", label: "Pendaftar" },
   { key: "perlu_verifikasi", status: "PERLU_VERIFIKASI", label: labelStatusVerifikasiBerkas.PERLU_VERIFIKASI },
   { key: "menunggu_perbaikan", status: "MENUNGGU_PERBAIKAN", label: labelStatusVerifikasiBerkas.MENUNGGU_PERBAIKAN },
   { key: "terverifikasi", status: "TERVERIFIKASI", label: labelStatusVerifikasiBerkas.TERVERIFIKASI },
   { key: "belum_finalisasi", status: "BELUM_FINALISASI", label: labelStatusVerifikasiBerkas.BELUM_FINALISASI },
];

export const teksBerkas = (j: JumlahBerkas): string => (j.syarat === 0 ? "Tanpa syarat" : `${j.valid}/${j.syarat} valid`);

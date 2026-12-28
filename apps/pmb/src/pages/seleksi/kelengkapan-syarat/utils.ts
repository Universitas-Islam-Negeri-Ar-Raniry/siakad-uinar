import type { Dispatch, SetStateAction } from "react";

export { opsiJenisProgram, opsiPeriode, type FormOptions, type OptionItem } from "../../kelulusan/registrasi-ulang/utils";

export const endpoint = "/seleksi/kelengkapan-syarat";
export const ringkasanEndpoint = `${endpoint}/ringkasan`;
export const eksporEndpoint = `${endpoint}/ekspor`;

export const ITEM_KELENGKAPAN = ["bayar", "foto", "berkas", "ayah", "ibu", "pendidikan", "pilihan"] as const;
export type ItemKelengkapan = (typeof ITEM_KELENGKAPAN)[number];

export const LABEL_ITEM: Record<ItemKelengkapan, string> = {
   bayar: "Pembayaran formulir",
   foto: "Pas foto",
   berkas: "Berkas administrasi wajib",
   ayah: "Data ayah",
   ibu: "Data ibu",
   pendidikan: "Pendidikan terakhir",
   pilihan: "Pilihan program studi",
};

export type StatusKelengkapan = "BELUM_LENGKAP" | "SIAP_FINALISASI" | "SUDAH_FINALISASI";

export const LABEL_STATUS: Record<StatusKelengkapan, string> = {
   BELUM_LENGKAP: "Belum lengkap",
   SIAP_FINALISASI: "Siap finalisasi",
   SUDAH_FINALISASI: "Sudah finalisasi",
};

type Nama = { nama: string } | null;
export type IyaTidak = "IYA" | "TIDAK";

export type KelengkapanRow = {
   id: string;
   kode_pendaftar: string;
   nama_mahasiswa: string;
   handphone: string | null;
   telepon: string | null;
   email: string;
   sudah_dihubungi: IyaTidak;
   finalisasi_data: IyaTidak;
   periode_pendaftaran: { periode: Nama; gelombang: Nama; jalur_pendaftaran: Nama };
   jenis_program: { nama: string } | null;
   status: StatusKelengkapan;
   item: {
      bayar: boolean;
      foto: boolean;
      ayah: boolean;
      ibu: boolean;
      pendidikan: boolean;
      berkas: { terisi: number; wajib: number };
      /** `wajib` null = jalur nasional, pilihan tidak diperiksa. */
      pilihan: { jumlah: number; wajib: number | null };
   };
   kurang: ItemKelengkapan[];
};

export type RingkasanKelengkapan = {
   pendaftar: number;
   belum_lengkap: number;
   siap_finalisasi: number;
   sudah_finalisasi: number;
   belum_dihubungi: number;
   kurang: Record<ItemKelengkapan, number>;
};

export const defaultParams = { id_periode_pendaftaran: "", id_jenis_program: "", status: "", kurang: "", sudah_dihubungi: "", search: "" };

export type Params = typeof defaultParams;

export interface FilterParams {
   params: Params;
   search: string;
   handleSearch: () => void;
   setSearch: Dispatch<SetStateAction<string>>;
   setParams: Dispatch<SetStateAction<Params>>;
}

/** Ringkasan dihitung per cakupan saja, tidak ikut status, item kurang, dihubungi, dan pencarian. */
export const paramsRingkasan = ({ id_periode_pendaftaran, id_jenis_program }: Params) => ({ id_periode_pendaftaran, id_jenis_program });

/** Kartu ringkasan; `status` kosong = semua pendaftar. */
export const KARTU_STATUS: { key: "pendaftar" | "belum_lengkap" | "siap_finalisasi" | "sudah_finalisasi"; status: StatusKelengkapan | ""; label: string }[] = [
   { key: "pendaftar", status: "", label: "Pendaftar" },
   { key: "belum_lengkap", status: "BELUM_LENGKAP", label: LABEL_STATUS.BELUM_LENGKAP },
   { key: "siap_finalisasi", status: "SIAP_FINALISASI", label: LABEL_STATUS.SIAP_FINALISASI },
   { key: "sudah_finalisasi", status: "SUDAH_FINALISASI", label: LABEL_STATUS.SUDAH_FINALISASI },
];

export const teksBerkas = (b: { terisi: number; wajib: number }): string => (b.wajib === 0 ? "Tanpa syarat" : `${b.terisi}/${b.wajib}`);

export const teksPilihan = (p: { jumlah: number; wajib: number | null }): string => (p.wajib === null ? "—" : `${p.jumlah}/${p.wajib}`);

/** Status lengkap tiap item yang berlaku; pilihan tidak berlaku untuk jalur nasional. */
export const statusItem = ({ item }: KelengkapanRow): { item: ItemKelengkapan; lengkap: boolean }[] => [
   { item: "bayar", lengkap: item.bayar },
   { item: "foto", lengkap: item.foto },
   { item: "berkas", lengkap: item.berkas.terisi >= item.berkas.wajib },
   { item: "ayah", lengkap: item.ayah },
   { item: "ibu", lengkap: item.ibu },
   { item: "pendidikan", lengkap: item.pendidikan },
   ...(item.pilihan.wajib === null ? [] : [{ item: "pilihan" as const, lengkap: item.pilihan.jumlah >= item.pilihan.wajib }]),
];

export const persenLengkap = (row: KelengkapanRow): number => {
   const daftar = statusItem(row);
   return Math.round((daftar.filter((d) => d.lengkap).length / daftar.length) * 100);
};

import type { IyaTidak } from "@/lib/types/iya_tidak";
import type { Dispatch, SetStateAction } from "react";
import type { KodeNamaOption, SyaratPendaftaranRow } from "../periode-pendaftaran/utils";

export const endpoint = "/pengaturan/syarat-seleksi";

/** Halaman detail periode pendaftaran; syarat baru ditambahkan dari tab Syarat Pendaftaran di sana. */
export const periodePendaftaranEndpoint = "/pengaturan/periode-pendaftaran";

type Nama = { nama: string } | null;

/** Ringkasan periode untuk label: periode · gelombang · jalur. */
export type PeriodeLabel = { id: string; periode: Nama; gelombang: Nama; jalur_pendaftaran: Nama };

export type PeriodeRingkas = PeriodeLabel & {
   id_periode: string | number;
   status: string;
   tanggal_mulai: string;
   tanggal_berakhir: string;
};

/** Baris syarat pendaftaran beserta periodenya dan jumlah berkas pendaftar yang sudah diunggah. */
export type SyaratSeleksiRow = SyaratPendaftaranRow & {
   periode_pendaftaran: PeriodeRingkas | null;
   _count: { berkas_pendaftar: number };
};

/** Mis. "2026/2027 Ganjil · Gelombang 1 · SNBP"; bagian yang kosong dilewati, id dipakai bila semuanya kosong. */
export const labelPeriode = (p: PeriodeLabel): string =>
   [p.periode?.nama, p.gelombang?.nama, p.jalur_pendaftaran?.nama].filter(Boolean).join(" · ") || p.id;

/** Hanya status wajib yang bisa diubah di halaman ini. */
export type EditFormValues = { wajib: IyaTidak };

export const mapRowToFormValues = (row: SyaratSeleksiRow): EditFormValues => ({ wajib: row.wajib as IyaTidak });

export const transformPayload = (value: EditFormValues) => ({ wajib: value.wajib });

/** Isi `/form-options`: periode yang sudah punya syarat pendaftaran dan jenis syarat seleksi. */
export type ContentOptions = {
   periode_pendaftaran?: Array<PeriodeLabel & { tanggal_mulai: string }>;
   jenis_syarat_seleksi?: KodeNamaOption[];
};

export type OptionItem = { value: string; label: string };

export const optionsWajib: OptionItem[] = [
   { value: "IYA", label: "Wajib" },
   { value: "TIDAK", label: "Tidak wajib" },
];

export const defaultParams = {
   search: "",
   id_periode_pendaftaran: "",
   id_jenis_syarat_seleksi: "",
   wajib: "",
};

export type Params = typeof defaultParams;

export interface FilterParams {
   params: Params;
   search: string;
   handleSearch: () => void;
   setSearch: Dispatch<SetStateAction<string>>;
   setParams: Dispatch<SetStateAction<Params>>;
}

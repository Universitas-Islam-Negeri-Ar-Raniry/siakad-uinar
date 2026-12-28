import type { Dispatch, SetStateAction } from "react";
import type { JadwalSeleksiPendaftaranRow, KodeNamaOption, RuangKuliahOption } from "../periode-pendaftaran/utils";
import { toJam } from "../periode-pendaftaran/utils";

export const endpoint = "/pengaturan/seleksi-pendaftaran";

/** Halaman detail periode pendaftaran; tahapan dan jadwal seleksi baru ditambahkan dari sana. */
export const periodePendaftaranEndpoint = "/pengaturan/periode-pendaftaran";

type NamaOption<TId> = { id: TId; nama: string };

/** Baris jadwal seleksi beserta periodenya; Decimal dikirim API sebagai string, tanggal & jam sebagai ISO string. */
export type SeleksiRow = JadwalSeleksiPendaftaranRow & {
   periode_pendaftaran: {
      id: string;
      id_periode: string | number;
      status: string;
      tanggal_mulai: string;
      tanggal_berakhir: string;
      periode: { id_periode: string | number; nama: string } | null;
      gelombang: NamaOption<string> | null;
      jalur_pendaftaran: NamaOption<number> | null;
   } | null;
};

/** Nilai form dialog ubah: hanya waktu; ruang diatur di halaman Ruang & Peserta jadwal seleksi. */
export type EditFormValues = {
   tanggal_mulai: string;
   tanggal_selesai: string;
   jam_mulai: string;
   jam_selesai: string;
};

export const emptyEditValues: EditFormValues = {
   tanggal_mulai: "",
   tanggal_selesai: "",
   jam_mulai: "",
   jam_selesai: "",
};

export const mapRowToFormValues = (row: SeleksiRow): EditFormValues => ({
   // API mengirim tanggal sebagai ISO string; DatePicker memakai `yyyy-MM-dd`.
   tanggal_mulai: row.tanggal_mulai ? String(row.tanggal_mulai).slice(0, 10) : "",
   tanggal_selesai: row.tanggal_selesai ? String(row.tanggal_selesai).slice(0, 10) : "",
   jam_mulai: toJam(row.jam_mulai),
   jam_selesai: toJam(row.jam_selesai),
});

/** Periode, tahapan, dan jenis program tidak ikut dikirim; backend memakai milik baris. */
export const transformPayload = (value: EditFormValues) => ({
   tanggal_mulai: value.tanggal_mulai,
   tanggal_selesai: value.tanggal_selesai,
   jam_mulai: value.jam_mulai,
   jam_selesai: value.jam_selesai,
});

/** Isi `/form-options`: periode yang sudah punya jadwal seleksi (beserta jenis programnya), jenis seleksi, dan ruang kuliah. */
export type ContentOptions = {
   periode_pendaftaran?: Array<{
      id: string;
      tanggal_mulai: string;
      periode: { nama: string } | null;
      gelombang: { nama: string } | null;
      jalur_pendaftaran: { nama: string } | null;
      jenis_program_periode_pendaftaran: Array<{ id: string; jenis_program: { kode: string; nama: string } | null }>;
   }>;
   jenis_seleksi?: KodeNamaOption[];
   ruang_kuliah?: RuangKuliahOption[];
};

export type OptionItem = { value: string; label: string };

export const defaultParams = {
   search: "",
   id_periode_pendaftaran: "",
   id_jenis_seleksi: "",
   id_jenis_program_periode_pendaftaran: "",
};

export type Params = typeof defaultParams;

export interface FilterParams {
   params: Params;
   search: string;
   handleSearch: () => void;
   setSearch: Dispatch<SetStateAction<string>>;
   setParams: Dispatch<SetStateAction<Params>>;
}

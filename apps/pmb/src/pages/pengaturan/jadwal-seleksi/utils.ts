import type { Dispatch, SetStateAction } from "react";
import type { SeleksiRow } from "../seleksi-pendaftaran/utils";
import { toJam, type KodeNamaOption, type RuangKuliahOption } from "../periode-pendaftaran/utils";

export const endpoint = "/pengaturan/jadwal-seleksi";

/** Halaman detail periode pendaftaran; tahapan seleksi dan jenis program diatur dari sana. */
export const periodePendaftaranEndpoint = "/pengaturan/periode-pendaftaran";

/** Baris tabel / respons detail: jadwal seleksi beserta periode, tahapan, jenis program, dan ruangnya. */
export type JadwalSeleksiRow = SeleksiRow;

export type OptionItem = { value: string; label: string };

/** Isi `/form-options`: semua periode pendaftaran beserta tahapan seleksi & jenis programnya, jenis seleksi, dan ruang kuliah. */
export type ContentOptions = {
   periode_pendaftaran?: Array<{
      id: string;
      tanggal_mulai: string;
      periode: { nama: string } | null;
      gelombang: { nama: string } | null;
      jalur_pendaftaran: { nama: string } | null;
      seleksi_pendaftaran: Array<{
         id: string;
         urutan: number;
         jenis_seleksi: { kode: string; nama: string; menggunakan_ruangan: string | null } | null;
      }>;
      jenis_program_periode_pendaftaran: Array<{ id: string; jenis_program: { kode: string; nama: string } | null }>;
   }>;
   jenis_seleksi?: KodeNamaOption[];
   ruang_kuliah?: RuangKuliahOption[];
};

/** Nilai form tambah & ubah. Ruang diatur di halaman Ruang & Peserta (`detail/:id`). */
export type FormValues = {
   id_periode_pendaftaran: string;
   id_seleksi_pendaftaran: string;
   id_jenis_program_periode_pendaftaran: string;
   tanggal_mulai: string;
   tanggal_selesai: string;
   jam_mulai: string;
   jam_selesai: string;
};

export const defaultValues: FormValues = {
   id_periode_pendaftaran: "",
   id_seleksi_pendaftaran: "",
   id_jenis_program_periode_pendaftaran: "",
   tanggal_mulai: "",
   tanggal_selesai: "",
   jam_mulai: "",
   jam_selesai: "",
};

export const mapDetailToFormValues = (row: JadwalSeleksiRow): FormValues => ({
   id_periode_pendaftaran: row.id_periode_pendaftaran,
   id_seleksi_pendaftaran: row.id_seleksi_pendaftaran,
   id_jenis_program_periode_pendaftaran: row.id_jenis_program_periode_pendaftaran,
   // API mengirim tanggal sebagai ISO string; DatePicker memakai `yyyy-MM-dd`.
   tanggal_mulai: row.tanggal_mulai ? String(row.tanggal_mulai).slice(0, 10) : "",
   tanggal_selesai: row.tanggal_selesai ? String(row.tanggal_selesai).slice(0, 10) : "",
   jam_mulai: toJam(row.jam_mulai),
   jam_selesai: toJam(row.jam_selesai),
});

export const transformPayload = (value: FormValues) => ({
   id_periode_pendaftaran: value.id_periode_pendaftaran,
   id_seleksi_pendaftaran: value.id_seleksi_pendaftaran,
   id_jenis_program_periode_pendaftaran: value.id_jenis_program_periode_pendaftaran,
   tanggal_mulai: value.tanggal_mulai,
   tanggal_selesai: value.tanggal_selesai,
   jam_mulai: value.jam_mulai,
   jam_selesai: value.jam_selesai,
});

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

import type { Dispatch, SetStateAction } from "react";
import type { KodeNamaOption, ProgramStudiOption } from "../periode-pendaftaran/utils";

export const endpoint = "/pengaturan/program-studi";

/** Halaman detail periode pendaftaran; prodi baru ditambahkan dari sana. */
export const periodePendaftaranEndpoint = "/pengaturan/periode-pendaftaran";

type NamaOption<TId> = { id: TId; nama: string };

/** Baris program studi pendaftaran; kolom Decimal (`kuota`, `prefix_nim`, `jumlah_urut_nim`) dikirim API sebagai string. */
export type ProgramStudiRow = {
   id: string;
   id_periode_pendaftaran: string;
   id_jenis_program_periode_pendaftaran: string;
   id_program_studi: string;
   kuota: string | number | null;
   prefix_nim: string | number;
   jumlah_urut_nim: string | number;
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
   program_studi: ProgramStudiOption | null;
   jenis_program_periode_pendaftaran: {
      id: string;
      id_jenis_program: string;
      jenis_program: KodeNamaOption | null;
   } | null;
};

export type ProgramStudiFormValues = {
   kuota: string;
   prefix_nim: string;
   jumlah_urut_nim: string;
};

export const defaultValues: ProgramStudiFormValues = {
   kuota: "",
   prefix_nim: "",
   jumlah_urut_nim: "",
};

export const mapRowToFormValues = (row: ProgramStudiRow): ProgramStudiFormValues => ({
   kuota: row.kuota == null ? "" : String(row.kuota),
   prefix_nim: String(row.prefix_nim ?? ""),
   jumlah_urut_nim: String(row.jumlah_urut_nim ?? ""),
});

/** Kuota kosong berarti tanpa batas, dikirim sebagai `null`. */
export const transformPayload = (value: ProgramStudiFormValues) => ({
   kuota: value.kuota === "" ? null : Number(value.kuota),
   prefix_nim: Number(value.prefix_nim),
   jumlah_urut_nim: Number(value.jumlah_urut_nim),
});

/** Format "jenjang - nama", mis. "S1 - Aqidah dan Filsafat Islam". */
export const formatNamaProgramStudi = (programStudi: ProgramStudiOption | null) => {
   if (!programStudi) return "-";

   const jenjang = programStudi.tingkat_pend?.jenjang;
   return jenjang ? `${jenjang} - ${programStudi.nama}` : programStudi.nama;
};

/** Isi `/form-options`: periode pendaftaran yang sudah punya program studi. */
export type ContentOptions = {
   periode_pendaftaran?: Array<{
      id: string;
      tanggal_mulai: string;
      periode: { nama: string } | null;
      gelombang: { nama: string } | null;
      jalur_pendaftaran: { nama: string } | null;
   }>;
};

export type OptionItem = { value: string; label: string };

export const defaultParams = {
   search: "",
   id_periode_pendaftaran: "",
};

export type Params = typeof defaultParams;

export interface FilterParams {
   params: Params;
   search: string;
   handleSearch: () => void;
   setSearch: Dispatch<SetStateAction<string>>;
   setParams: Dispatch<SetStateAction<Params>>;
}

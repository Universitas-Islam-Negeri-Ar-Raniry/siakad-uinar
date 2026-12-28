import type { Dispatch, SetStateAction } from "react";
import { labelPeriode, type OptionItem } from "../../pengaturan/syarat-seleksi/utils";

export type { OptionItem };

export const endpoint = "/kelulusan/generate-mahasiswa";
export const ringkasanEndpoint = "/kelulusan/generate-mahasiswa/ringkasan";

export type StatusGenerate = "BELUM_DAFTAR_ULANG" | "MENUNGGU_PEMBAYARAN" | "SIAP" | "SUDAH";

export const LABEL_STATUS_GENERATE: Record<StatusGenerate, string> = {
   BELUM_DAFTAR_ULANG: "Belum daftar ulang",
   MENUNGGU_PEMBAYARAN: "Menunggu pembayaran",
   SIAP: "Siap di-generate",
   SUDAH: "Sudah menjadi mahasiswa",
};

export const optionsStatus: OptionItem[] = Object.entries(LABEL_STATUS_GENERATE).map(([value, label]) => ({ value, label }));

type Nama = { nama: string } | null;

export type GenerateMahasiswaRow = {
   id: string;
   kode_pendaftar: string;
   nama_mahasiswa: string;
   nik: string;
   jenis_kelamin: string;
   jenis_program: { nama: string } | null;
   periode_pendaftaran: { periode: Nama; gelombang: Nama; jalur_pendaftaran: Nama };
   prodi_diterima: { id: string; nama: string; jenjang: string } | null;
   daftar_ulang: { nim: string | null; lunas_pada: string | null } | null;
   status: StatusGenerate;
};

export type Ringkasan = { diterima: number; belum_daftar_ulang: number; menunggu_pembayaran: number; siap: number; sudah: number };

export type HasilGenerate = {
   dibuat: { kode: string; nim: string; biodata: "BARU" | "LAMA" }[];
   sudah: number;
   gagal: { kode: string; pesan: string }[];
};

/** Isi `/form-options`. */
export type FormOptions = {
   periode_pendaftaran: {
      id: string;
      id_periode: number;
      tanggal_mulai: string;
      periode: Nama;
      gelombang: Nama;
      jalur_pendaftaran: Nama;
      id_program_studi: string[];
   }[];
   program_studi: { id: string; nama: string; jenjang: string; tahun_kurikulum: { id: number; tahun: number; keterangan: string }[] }[];
};

export const defaultParams = { id_periode_pendaftaran: "", id_program_studi: "", status: "", search: "" };

export type Params = typeof defaultParams;

export interface FilterParams {
   params: Params;
   search: string;
   handleSearch: () => void;
   setSearch: Dispatch<SetStateAction<string>>;
   setParams: Dispatch<SetStateAction<Params>>;
}

/** Generate butuh periode dan prodi; daftar tetap tampil tanpa keduanya. */
export const cakupanLengkap = (p: Params): boolean => Boolean(p.id_periode_pendaftaran && p.id_program_studi);

export const opsiPeriode = (o: FormOptions): OptionItem[] => o.periode_pendaftaran.map((p) => ({ value: p.id, label: labelPeriode(p) }));

/** Tanpa periode: semua prodi yang pernah dibuka di PMB. */
export const opsiProdiPeriode = (o: FormOptions, idPeriode: string): OptionItem[] => {
   if (!idPeriode) return o.program_studi.map((p) => ({ value: String(p.id), label: `${p.jenjang} ${p.nama}` }));
   const milik = new Set(o.periode_pendaftaran.find((p) => p.id === idPeriode)?.id_program_studi ?? []);
   return o.program_studi.filter((p) => milik.has(p.id)).map((p) => ({ value: String(p.id), label: `${p.jenjang} ${p.nama}` }));
};

export const opsiTahunKurikulum = (o: FormOptions, idProdi: string): OptionItem[] =>
   (o.program_studi.find((p) => String(p.id) === idProdi)?.tahun_kurikulum ?? []).map((t) => ({
      value: String(t.id),
      label: `${t.tahun} - ${t.keterangan}`,
   }));

export const pesanHasilGenerate = (h: HasilGenerate): string =>
   `${h.dibuat.length} mahasiswa dibuat, ${h.sudah} sudah ada sebelumnya.${h.gagal.length ? ` ${h.gagal.length} gagal.` : ""}`;

import type { Dispatch, SetStateAction } from "react";
import type { OptionItem } from "../registrasi-ulang/utils";

export { opsiPeriode, opsiProdi, type FormOptions, type OptionItem } from "../registrasi-ulang/utils";

export const endpoint = "/kelulusan/pembatalan-nim";

export type StatusNim = "AKTIF" | "DIBATALKAN";

export const LABEL_STATUS_NIM: Record<StatusNim, string> = {
   AKTIF: "NIM aktif",
   DIBATALKAN: "NIM dibatalkan",
};

export const optionsStatus: OptionItem[] = Object.entries(LABEL_STATUS_NIM).map(([value, label]) => ({ value, label }));

type Nama = { nama: string } | null;

export type InfoPembatalan = {
   alasan: string;
   dibatalkan_pada: string;
   dibatalkan_oleh: string | null;
   riwayat_dihapus: boolean;
   biodata_dihapus: boolean;
};

export type PembatalanNimRow = {
   id: string;
   kode_pendaftar: string;
   nama_mahasiswa: string;
   nik: string;
   aktif: boolean;
   periode_pendaftaran: { periode: Nama; gelombang: Nama; jalur_pendaftaran: Nama };
   prodi: { nama: string; jenjang: string } | null;
   jenis_program: { nama: string } | null;
   nim: string;
   lunas_pada: string;
   sudah_mahasiswa: boolean;
   pembatalan: InfoPembatalan | null;
   status: StatusNim;
};

export type DampakPembatalan = { nim: string; sudah_mahasiswa: boolean; data_akademik: string[]; biodata: "HAPUS" | "PERTAHANKAN" | null };

export type HasilPembatalan = { nim: string; riwayat_dihapus: boolean; biodata_dihapus: boolean };

export const defaultParams = { id_periode_pendaftaran: "", id_program_studi: "", status: "", search: "" };

export type Params = typeof defaultParams;

export interface FilterParams {
   params: Params;
   search: string;
   handleSearch: () => void;
   setSearch: Dispatch<SetStateAction<string>>;
   setParams: Dispatch<SetStateAction<Params>>;
}

export const bisaDibatalkan = (r: PembatalanNimRow): boolean => r.status === "AKTIF";

/** Daftar akibat pembatalan yang ditampilkan sebelum admin mengonfirmasi. */
export const ringkasDampak = (d: DampakPembatalan): string[] => {
   const hasil = [`NIM ${d.nim} ditandai batal dan tidak akan dipakai lagi.`, "Pendaftar dinonaktifkan."];
   if (!d.sudah_mahasiswa) return hasil;

   hasil.push("Data riwayat pendidikan di SIAKAD dihapus.");
   if (d.biodata === "HAPUS") hasil.push("Biodata mahasiswa beserta data orang tua dihapus.");
   else if (d.biodata === "PERTAHANKAN") hasil.push("Biodata mahasiswa dipertahankan karena dipakai riwayat lain.");
   return hasil;
};

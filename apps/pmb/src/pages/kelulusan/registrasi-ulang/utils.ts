import type { Dispatch, SetStateAction } from "react";
import { labelPeriode, type OptionItem } from "../../pengaturan/syarat-seleksi/utils";

export type { OptionItem };

export const endpoint = "/kelulusan/registrasi-ulang";
export const ringkasanEndpoint = "/kelulusan/registrasi-ulang/ringkasan";

export type StatusDaftarUlang = "BELUM" | "MENUNGGU_PEMBAYARAN" | "LUNAS";
export type FaseDaftarUlang = "BELUM_DIBUKA" | "DIBUKA" | "BERAKHIR";

export const LABEL_STATUS: Record<StatusDaftarUlang, string> = {
   BELUM: "Belum daftar ulang",
   MENUNGGU_PEMBAYARAN: "Menunggu pembayaran",
   LUNAS: "Lunas",
};

export const LABEL_FASE: Record<FaseDaftarUlang, string> = {
   BELUM_DIBUKA: "Belum dibuka",
   DIBUKA: "Sedang dibuka",
   BERAKHIR: "Sudah berakhir",
};

export const optionsStatus: OptionItem[] = Object.entries(LABEL_STATUS).map(([value, label]) => ({ value, label }));

type Nama = { nama: string } | null;

export type DaftarUlang = {
   dikonfirmasi_pada: string;
   lunas_pada: string | null;
   lunas_oleh: string | null;
   catatan_pembayaran: string | null;
   nim: string | null;
};

export type RegistrasiUlangRow = {
   id: string;
   kode_pendaftar: string;
   nama_mahasiswa: string;
   nik: string;
   aktif: boolean;
   handphone: string | null;
   telepon: string | null;
   email: string | null;
   periode_pendaftaran: { periode: Nama; gelombang: Nama; jalur_pendaftaran: Nama; tanggal_awal_daftar_ulang: string; tanggal_akhir_daftar_ulang: string };
   fase: FaseDaftarUlang;
   jenis_program: { nama: string } | null;
   prodi_diterima: { id: string; nama: string; jenjang: string } | null;
   daftar_ulang: DaftarUlang | null;
   status: StatusDaftarUlang;
   nim_dibatalkan: boolean;
};

export type RegistrasiUlangDetail = RegistrasiUlangRow & {
   foto_diperbarui: string | null;
   pembatalan_nim: { nim: string; alasan: string; dibatalkan_pada: string; dibatalkan_oleh: string | null } | null;
};

export const detailUrl = (id: string) => `${endpoint}/detail/${id}`;

export type Tahap = {
   kunci: "diterima" | "konfirmasi" | "lunas" | "nim";
   label: string;
   status: "selesai" | "menunggu" | "batal";
   waktu: string | null;
   keterangan: string | null;
};

/** Alur daftar ulang dari diterima sampai NIM terbit; NIM yang dibatalkan menandai tahap terakhir sebagai batal. */
export const tahapanDaftarUlang = (d: RegistrasiUlangDetail): Tahap[] => {
   const du = d.daftar_ulang;
   const lunas = Boolean(du?.lunas_pada);
   const prodi = d.prodi_diterima ? `${d.prodi_diterima.jenjang} ${d.prodi_diterima.nama}` : null;
   const batal = d.pembatalan_nim;
   return [
      { kunci: "diterima", label: "Diterima", status: "selesai", waktu: null, keterangan: prodi },
      { kunci: "konfirmasi", label: "Konfirmasi daftar ulang", status: du ? "selesai" : "menunggu", waktu: du?.dikonfirmasi_pada ?? null, keterangan: null },
      { kunci: "lunas", label: "Pembayaran lunas", status: lunas ? "selesai" : "menunggu", waktu: du?.lunas_pada ?? null, keterangan: du?.catatan_pembayaran ?? null },
      batal
         ? { kunci: "nim", label: "NIM dibatalkan", status: "batal", waktu: batal.dibatalkan_pada, keterangan: `${batal.nim} · ${batal.alasan}` }
         : { kunci: "nim", label: "NIM terbit", status: du?.nim ? "selesai" : "menunggu", waktu: du?.nim ? du.lunas_pada : null, keterangan: du?.nim ?? null },
   ];
};

export type RingkasanRegistrasi = { diterima: number; belum: number; menunggu: number; lunas: number };

export type JawabanAdmin = { id: string; kode: string; pertanyaan: string; jenis: string; jawaban: string[] };

export type HasilLunas = { lunas: { kode: string; nim: string }[]; gagal: { kode: string; pesan: string }[] };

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
      id_jenis_program: string[];
   }[];
   jenis_program: { id: string; nama: string }[];
   program_studi: { id: string; nama: string; jenjang: string }[];
};

export const defaultParams = { id_periode_pendaftaran: "", id_jenis_program: "", id_program_studi: "", status: "", search: "" };

export type Params = typeof defaultParams;

export interface FilterParams {
   params: Params;
   search: string;
   handleSearch: () => void;
   setSearch: Dispatch<SetStateAction<string>>;
   setParams: Dispatch<SetStateAction<Params>>;
}

export const opsiPeriode = (o: FormOptions): OptionItem[] => o.periode_pendaftaran.map((p) => ({ value: p.id, label: labelPeriode(p) }));

const periodeDari = (o: FormOptions, idPeriode: string) => o.periode_pendaftaran.find((p) => p.id === idPeriode);

/** Tanpa periode: semua jenis program yang pernah dibuka. */
export const opsiJenisProgram = (o: FormOptions, idPeriode: string): OptionItem[] => {
   const milik = idPeriode ? new Set(periodeDari(o, idPeriode)?.id_jenis_program ?? []) : null;
   return o.jenis_program.filter((j) => !milik || milik.has(j.id)).map((j) => ({ value: j.id, label: j.nama }));
};

/** Tanpa periode: semua prodi yang pernah dibuka di PMB. */
export const opsiProdi = (o: FormOptions, idPeriode: string): OptionItem[] => {
   const milik = idPeriode ? new Set(periodeDari(o, idPeriode)?.id_program_studi ?? []) : null;
   return o.program_studi.filter((p) => !milik || milik.has(p.id)).map((p) => ({ value: String(p.id), label: `${p.jenjang} ${p.nama}` }));
};

/** Ringkasan dihitung per cakupan saja, tidak ikut status dan pencarian. */
export const paramsRingkasan = ({ id_periode_pendaftaran, id_jenis_program, id_program_studi }: Params) => ({
   id_periode_pendaftaran,
   id_jenis_program,
   id_program_studi,
});

export const LABEL_NIM_DIBATALKAN = "NIM dibatalkan";

/** Pendaftar lunas yang NIM-nya dibatalkan (pengunduran diri) tidak ditampilkan sebagai Lunas. */
export const labelStatusBaris = (r: Pick<RegistrasiUlangRow, "status" | "nim_dibatalkan">): string =>
   r.nim_dibatalkan ? LABEL_NIM_DIBATALKAN : LABEL_STATUS[r.status];

export const bisaDitandaiLunas = (r: RegistrasiUlangRow): boolean => r.aktif && r.status === "MENUNGGU_PEMBAYARAN";

export const pesanHasilLunas = (h: HasilLunas, message?: string): string =>
   `${message ?? `${h.lunas.length} ditandai lunas.`}${h.gagal.length ? ` ${h.gagal.length} gagal.` : ""}`;

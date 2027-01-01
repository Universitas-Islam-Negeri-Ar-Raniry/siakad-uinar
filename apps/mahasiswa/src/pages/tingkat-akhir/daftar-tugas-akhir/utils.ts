import type { DosenPembimbingTa } from "@/lib/types/dosen_pembimbing_ta";
import type { DosenPengujiTa } from "@/lib/types/dosen_penguji_ta";
import type { JadwalUjianTa } from "@/lib/types/jadwal_ujian_ta";
import type { Periode } from "@/lib/types/periode";
import type { TugasAkhir as TugasAkhirModel } from "@/lib/types/tugas_akhir";

export const endpoint = "/tingkat-akhir/daftar-tugas-akhir";

export type JadwalSidang = Pick<JadwalUjianTa, "id" | "tanggal_ujian" | "jenis_ruangan"> & {
   tahap: string;
   jam_mulai: string | null;
   jam_selesai: string | null;
   ruang: string | null;
   url_ujian: string | null;
   mengulang: boolean;
   penguji: Pick<DosenPengujiTa, "id" | "nip" | "nama" | "penguji_ke">[];
};

export type TugasAkhir = Pick<
   TugasAkhirModel,
   | "id"
   | "judul"
   | "judul_en"
   | "topik"
   | "topik_en"
   | "abstrak"
   | "status"
   | "tanggal_pengajuan"
   | "tanggal_mulai"
   | "tanggal_selesai"
   | "nomor_sk"
   | "tanggal_sk"
   | "link_berkas_tugas_akhir"
> & {
   jenis: string;
   tahap: string;
   daftar_tahap: { id: string; nama: string; saat_ini: boolean }[];
   periode_mulai: Pick<Periode, "nama">;
   periode_selesai: Pick<Periode, "nama"> | null;
   pembimbing: Pick<DosenPembimbingTa, "id" | "nip" | "nama" | "pembimbing_ke">[];
   jadwal_sidang: JadwalSidang[];
};

export interface DaftarTugasAkhir {
   tugas_akhir?: TugasAkhir[];
}

export const status_syarat_ujian = {
   BELUM: "BELUM",
   MENUNGGU: "MENUNGGU",
   TOLAK: "TOLAK",
   SETUJU: "SETUJU",
} as const;

export type StatusSyaratUjian = (typeof status_syarat_ujian)[keyof typeof status_syarat_ujian];

export type SyaratUjian = {
   id: string;
   nama: string;
   keterangan: string | null;
   status: StatusSyaratUjian;
   /** Alasan pemeriksa; hanya terisi bila berkas perlu diperbaiki. */
   catatan: string | null;
   ada_berkas: boolean;
   boleh_unggah: boolean;
};

export interface DaftarSyaratUjian {
   aktif?: boolean;
   tahap?: {
      id: string;
      nama: string;
      /** Null bila tahapnya sudah terbuka. */
      alasan_terkunci: string | null;
      syarat: SyaratUjian[];
   }[];
}

/** Sama dengan batas di server (lib/upload.ts dan limit multipart 10 MB). */
const MAKS_UKURAN = 10 * 1024 * 1024;
export const EKSTENSI_SYARAT = ["pdf", "docx", "xlsx", "jpg", "jpeg", "png"];

/** Pemeriksaan cepat sebelum mengirim; server tetap memeriksa isi berkas. */
export const masalahBerkas = ({ name, size }: File): string | null => {
   const ekstensi = name.split(".").pop()?.toLowerCase() ?? "";

   if (!EKSTENSI_SYARAT.includes(ekstensi)) return "Gunakan berkas PDF, DOCX, XLSX, JPG, atau PNG.";
   if (size > MAKS_UKURAN) return "Ukuran berkas maksimal 10 MB.";

   return null;
};

export const status_bimbingan = {
   MENUNGGU: "MENUNGGU",
   TOLAK: "TOLAK",
   SETUJU: "SETUJU",
} as const;

export type StatusBimbingan = (typeof status_bimbingan)[keyof typeof status_bimbingan];

type Pembimbing = Pick<DosenPembimbingTa, "id" | "nip" | "nama">;

export type Bimbingan = {
   id: string;
   /** YYYY-MM-DD */
   tanggal: string;
   pembimbing: Pembimbing;
   topik: string;
   deskripsi: string;
   link_pendukung: string;
   status: StatusBimbingan;
   /** Alasan pemeriksa; hanya terisi bila ditolak. */
   catatan: string | null;
   ada_lampiran: boolean;
   boleh_ubah: boolean;
};

export interface DaftarBimbingan {
   aktif?: boolean;
   pembimbing?: Pembimbing[];
   bimbingan?: Bimbingan[];
}

export const isianBimbingan = (data?: Bimbingan) => ({
   tanggal_bimbingan: data?.tanggal ?? "",
   id_dosen_pembimbing_ta: data?.pembimbing.id ?? "",
   topik: data?.topik ?? "",
   deskripsi: data?.deskripsi ?? "",
   link_pendukung: data?.link_pendukung ?? "",
   lampiran: null as File | null,
});

/** Tanggal hari ini di WIB (YYYY-MM-DD), sama dengan patokan server. */
export const hariIniWib = () => new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Jakarta" });

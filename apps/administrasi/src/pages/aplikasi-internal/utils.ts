import type { ApiKlien } from "@/lib/types/api_klien";
import type { ApiKunci } from "@/lib/types/api_kunci";
import type { ApiLogAkses } from "@/lib/types/api_log_akses";

export const endpoint = "/aplikasi-internal";

export const MAKS_KUNCI_AKTIF = 2;

export const daftarIzin = [
   {
      id: "mahasiswa",
      title: "Data mahasiswa",
      description:
         "NIM, nama, prodi, fakultas, angkatan, status per semester, jenis kelamin, tempat dan tanggal lahir, serta kewarganegaraan.",
   },
   {
      id: "mahasiswa_rinci",
      title: "Data mahasiswa untuk surat",
      description: "Ditambah semester, alamat, dan judul tugas akhir.",
   },
   { id: "rekap", title: "Rekap mahasiswa", description: "Jumlah mahasiswa tanpa nama atau NIM." },
   { id: "referensi", title: "Data referensi", description: "Fakultas, prodi, periode, dan status mahasiswa." },
] as const;

export type Kunci = Pick<ApiKunci, "id" | "awalan" | "kedaluwarsa_pada" | "dicabut_pada" | "terakhir_dipakai" | "create_at"> & {
   bisa_dilihat: boolean;
};

export type Aplikasi = Pick<ApiKlien, "id" | "nama" | "penanggung_jawab" | "izin" | "batas_per_menit" | "aktif"> & {
   api_kunci?: Kunci[];
};

export type AplikasiFormValues = {
   nama: string;
   penanggung_jawab: string;
   izin: string[];
   batas_per_menit: string;
};

export const defaultValues: AplikasiFormValues = {
   nama: "",
   penanggung_jawab: "",
   izin: [],
   batas_per_menit: "120",
};

export const keFormValues = (aplikasi: Aplikasi): AplikasiFormValues => ({
   nama: aplikasi.nama,
   penanggung_jawab: aplikasi.penanggung_jawab,
   izin: aplikasi.izin,
   batas_per_menit: String(aplikasi.batas_per_menit),
});

export type StatusKunci = "Aktif" | "Kedaluwarsa" | "Dicabut";

export const statusKunci = (kunci: Kunci): StatusKunci => {
   if (kunci.dicabut_pada) return "Dicabut";

   // Tanpa tanggal kedaluwarsa berarti berlaku sampai dicabut.
   if (!kunci.kedaluwarsa_pada) return "Aktif";

   return new Date(kunci.kedaluwarsa_pada).getTime() > Date.now() ? "Aktif" : "Kedaluwarsa";
};

export type LogAkses = Pick<ApiLogAkses, "id" | "waktu" | "awalan" | "endpoint" | "kode_respons" | "durasi_ms" | "ip">;

export type HasilAkses = "Berhasil" | "Ditolak" | "Galat server";

/** Batas kodenya sama dengan ringkasan permintaan di beranda. */
export const hasilAkses = (kode: number): HasilAkses => {
   if (kode >= 500) return "Galat server";

   return kode >= 400 ? "Ditolak" : "Berhasil";
};

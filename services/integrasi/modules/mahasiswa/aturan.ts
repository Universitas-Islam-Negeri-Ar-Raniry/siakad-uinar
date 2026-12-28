import type { Prisma } from "../../../../generated/prisma/client";

export const JENIS_STATUS = ["STATUS_MAHASISWA", "JENIS_KELUAR"] as const;

export type JenisStatus = (typeof JENIS_STATUS)[number];

export type Status = { jenis: JenisStatus; kode: string; nama: string | null };

type Pilihan = { id: string; nama: string | null };

/** Sama dengan daftar mahasiswa di portal akademik: data lulus_do mengalahkan status mahasiswa. */
export function tentukanStatus(baris: { status_mahasiswa: Pilihan | null; lulus_do: { jenis_keluar: Pilihan } | null }): Status | null {
   if (baris.lulus_do) {
      const { id, nama } = baris.lulus_do.jenis_keluar;
      return { jenis: "JENIS_KELUAR", kode: id, nama };
   }

   return baris.status_mahasiswa
      ? { jenis: "STATUS_MAHASISWA", kode: baris.status_mahasiswa.id, nama: baris.status_mahasiswa.nama }
      : null;
}

/** Kolom riwayat_pendidikan.angkatan bisa kosong, jadi angkatan selalu dari periode masuk (20221 -> 2022). */
export function angkatanDariPeriode(idPeriode: number): number {
   return Math.floor(idPeriode / 10);
}

export function rentangPeriode(angkatan: number): { gte: number; lte: number } {
   return { gte: angkatan * 10, lte: angkatan * 10 + 9 };
}

export type FilterMahasiswa = {
   id_program_studi?: string;
   id_fakultas?: string;
   angkatan?: number;
   status_jenis?: JenisStatus;
   status?: string;
};

export function whereMahasiswa(filter: FilterMahasiswa): Prisma.riwayat_pendidikanWhereInput {
   return {
      ...(filter.id_program_studi && { id_prodi: filter.id_program_studi }),
      ...(filter.id_fakultas && { program_studi: { id_fakultas: filter.id_fakultas } }),
      ...(filter.angkatan && { id_periode_masuk: rentangPeriode(filter.angkatan) }),
      ...(filter.status_jenis === "STATUS_MAHASISWA" && { id_status_mahasiswa: filter.status, lulus_do: { is: null } }),
      ...(filter.status_jenis === "JENIS_KELUAR" && { lulus_do: { is: { id_jenis_keluar: filter.status } } }),
   };
}

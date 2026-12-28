import type { Prisma } from "../../../../../generated/prisma/client";
import type { IyaTidak } from "../../../../types/iya_tidak";

export type FilterSyaratSeleksi = {
   search?: string;
   id_periode_pendaftaran?: string;
   id_jenis_syarat_seleksi?: string;
   wajib?: IyaTidak;
};

/** Filter kosong (string `""` dari frontend) diabaikan; pencarian mencakup kode/nama syarat dan nama jenis syarat. */
export const bangunWhereSyaratSeleksi = (filter: FilterSyaratSeleksi): Prisma.syarat_pendaftaranWhereInput => {
   const search = filter.search?.trim();

   return {
      ...(filter.id_periode_pendaftaran ? { id_periode_pendaftaran: filter.id_periode_pendaftaran } : {}),
      ...(filter.id_jenis_syarat_seleksi ? { id_jenis_syarat_seleksi: filter.id_jenis_syarat_seleksi } : {}),
      ...(filter.wajib ? { wajib: filter.wajib } : {}),
      ...(search
         ? {
              OR: [
                 { syarat_seleksi: { kode: { contains: search, mode: "insensitive" } } },
                 { syarat_seleksi: { nama: { contains: search, mode: "insensitive" } } },
                 { jenis_syarat_seleksi: { nama: { contains: search, mode: "insensitive" } } },
              ],
           }
         : {}),
   };
};

/** `id_periode_pendaftaran` menjaga baris satu periode tetap berurutan saat tabel dikelompokkan per periode. */
export const URUTAN_SYARAT_SELEKSI: Prisma.syarat_pendaftaranOrderByWithRelationInput[] = [
   { periode_pendaftaran: { tanggal_mulai: "desc" } },
   { id_periode_pendaftaran: "asc" },
   { jenis_syarat_seleksi: { nama: "asc" } },
   { syarat_seleksi: { nama: "asc" } },
   // Nama syarat tidak unik; id menjamin urutan stabil antarhalaman.
   { id: "asc" },
];

/** Syarat yang sudah punya berkas pendaftar tidak boleh dihapus (FK `berkas_pendaftar` NoAction); `null` berarti boleh. */
export const pesanTolakHapusSyarat = (jumlahBerkas: number): string | null =>
   jumlahBerkas > 0
      ? `Syarat ini sudah dipakai ${jumlahBerkas} berkas pendaftar sehingga tidak dapat dihapus. Ubah menjadi tidak wajib bila tidak lagi diperlukan.`
      : null;

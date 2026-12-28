import { Prisma, PrismaClient } from "../../../../../generated/prisma/client";
import {
   jadwalSeleksiPendaftaranOrderBy,
   jadwalSeleksiPendaftaranSelectFields,
   denganRuang,
} from "../periode-pendaftaran/repository";

const selectFields = {
   ...jadwalSeleksiPendaftaranSelectFields,
   periode_pendaftaran: {
      select: {
         id: true,
         id_periode: true,
         status: true,
         tanggal_mulai: true,
         tanggal_berakhir: true,
         periode: { select: { id_periode: true, nama: true } },
         gelombang: { select: { id: true, nama: true } },
         jalur_pendaftaran: { select: { id: true, nama: true } },
      },
   },
} as const;

export const getAllRepository = async (
   prisma: PrismaClient,
   filter: {
      take: number;
      skip: number;
      search?: string;
      id_periode_pendaftaran?: string;
      id_jenis_seleksi?: string;
      id_jenis_program_periode_pendaftaran?: string;
   },
) => {
   const where: Prisma.jadwal_seleksi_pendaftaranWhereInput = {
      ...(filter.id_periode_pendaftaran ? { id_periode_pendaftaran: filter.id_periode_pendaftaran } : {}),
      ...(filter.id_jenis_seleksi ? { seleksi_pendaftaran: { id_jenis_seleksi: filter.id_jenis_seleksi } } : {}),
      ...(filter.id_jenis_program_periode_pendaftaran
         ? { id_jenis_program_periode_pendaftaran: filter.id_jenis_program_periode_pendaftaran }
         : {}),
      ...(filter.search
         ? {
              OR: [
                 { seleksi_pendaftaran: { jenis_seleksi: { kode: { contains: filter.search, mode: "insensitive" } } } },
                 { seleksi_pendaftaran: { jenis_seleksi: { nama: { contains: filter.search, mode: "insensitive" } } } },
                 { jenis_program_periode_pendaftaran: { jenis_program: { nama: { contains: filter.search, mode: "insensitive" } } } },
                 { ruang_jadwal_seleksi: { some: { ruang_kuliah: { OR: [{ kode: { contains: filter.search, mode: "insensitive" } }, { nama: { contains: filter.search, mode: "insensitive" } }] } } } },
              ],
           }
         : {}),
   };

   const [data, total] = await Promise.all([
      prisma.jadwal_seleksi_pendaftaran.findMany({
         where,
         take: filter.take,
         skip: filter.skip,
         select: selectFields,
         // `id_periode_pendaftaran` menjaga baris satu periode tetap berurutan bila tabel dikelompokkan per periode.
         orderBy: [{ periode_pendaftaran: { tanggal_mulai: "desc" } }, { id_periode_pendaftaran: "asc" }, ...jadwalSeleksiPendaftaranOrderBy],
      }),
      prisma.jadwal_seleksi_pendaftaran.count({ where }),
   ]);

   return { data: await denganRuang(data), total };
};

/** Kunci baris `id`, dipakai saat update agar periode, tahapan, dan jenis program tidak berubah. `null` jika tidak ditemukan. */
export const getKunciJadwalSeleksiRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.jadwal_seleksi_pendaftaran.findUnique({
      where: { id },
      select: { id_periode_pendaftaran: true, id_seleksi_pendaftaran: true, id_jenis_program_periode_pendaftaran: true },
   });
};

/**
 * Pilihan filter dan form ubah: periode pendaftaran yang sudah punya jadwal seleksi (terbaru lebih dulu) beserta jenis programnya,
 * jenis seleksi, dan ruang kuliah.
 */
export const getFormOptionsRepository = async (prisma: PrismaClient) => {
   const [periode_pendaftaran, jenis_seleksi, ruang_kuliah] = await Promise.all([
      prisma.periode_pendaftaran.findMany({
         where: { jadwal_seleksi_pendaftaran: { some: {} } },
         select: {
            id: true,
            tanggal_mulai: true,
            periode: { select: { nama: true } },
            gelombang: { select: { nama: true } },
            jalur_pendaftaran: { select: { nama: true } },
            jenis_program_periode_pendaftaran: {
               select: { id: true, jenis_program: { select: { kode: true, nama: true } } },
               orderBy: { jenis_program: { nama: "asc" } },
            },
         },
         orderBy: [{ tanggal_mulai: "desc" }, { id: "asc" }],
      }),
      prisma.jenis_seleksi.findMany({
         orderBy: { nama: "asc" },
         select: { id: true, kode: true, nama: true },
      }),
      prisma.ruang_kuliah.findMany({
         orderBy: { kode: "asc" },
         select: { id: true, kode: true, nama: true, kapasitas: true },
      }),
   ]);

   return { periode_pendaftaran, jenis_seleksi, ruang_kuliah };
};

import { Prisma, PrismaClient } from "../../../../../generated/prisma/client";
import { DateHelper } from "../../../helpers/date";
import {
   getReferensiJadwalSeleksiRepository,
   jadwalSeleksiPendaftaranOrderBy,
   jadwalSeleksiPendaftaranSelectFields,
   denganRuang,
   type JadwalSeleksiPendaftaranDataPayload,
} from "../periode-pendaftaran/repository";

type Db = PrismaClient | Prisma.TransactionClient;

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

export type JadwalSeleksiFilter = {
   take: number;
   skip: number;
   search?: string;
   id_periode_pendaftaran?: string;
   id_jenis_seleksi?: string;
   id_jenis_program_periode_pendaftaran?: string;
};

export const getAllRepository = async (prisma: PrismaClient, filter: JadwalSeleksiFilter) => {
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
         orderBy: [
            { periode_pendaftaran: { tanggal_mulai: "desc" } },
            { id_periode_pendaftaran: "asc" },
            ...jadwalSeleksiPendaftaranOrderBy,
         ],
      }),
      prisma.jadwal_seleksi_pendaftaran.count({ where }),
   ]);

   return { data: await denganRuang(data), total };
};

/** `null` jika id tidak ditemukan. */
export const getByIdRepository = async (prisma: PrismaClient, id: string) => {
   const row = await prisma.jadwal_seleksi_pendaftaran.findUnique({
      where: { id },
      select: selectFields,
   });

   return row ? denganRuang([row])[0] : null;
};

/** Tahapan seleksi dan jenis program milik periode untuk validasi satu jadwal. */
export const getReferensiRepository = async (prisma: PrismaClient, id_periode_pendaftaran: string, exclude_id?: string) =>
   await getReferensiJadwalSeleksiRepository(prisma, id_periode_pendaftaran, exclude_id);

export const createRepository = async (prisma: PrismaClient, payload: JadwalSeleksiPendaftaranDataPayload) => {
   return await prisma.jadwal_seleksi_pendaftaran.create({
      data: { ...payload, create_at: DateHelper.now() },
      select: { id: true },
   });
};

/** Mengembalikan jumlah baris yang diperbarui (0 jika id tidak ditemukan). */
export const updateRepository = async (prisma: Db, id: string, payload: JadwalSeleksiPendaftaranDataPayload) => {
   const { count } = await prisma.jadwal_seleksi_pendaftaran.updateMany({
      where: { id },
      data: { ...payload, update_at: DateHelper.now() },
   });

   return count;
};

/** Mengembalikan jumlah baris yang dihapus (0 jika id tidak ditemukan). */
export const deleteRepository = async (prisma: PrismaClient, id: string) => {
   const { count } = await prisma.jadwal_seleksi_pendaftaran.deleteMany({
      where: { id },
   });

   return count;
};

/**
 * Pilihan filter dan form: semua periode pendaftaran (terbaru lebih dulu) beserta tahapan seleksi dan jenis programnya,
 * jenis seleksi, dan ruang kuliah. Tahapan dan jenis program dipilih dari periode yang sama, jadi disertakan per periode.
 */
export const getFormOptionsRepository = async (prisma: PrismaClient) => {
   const [periode_pendaftaran, jenis_seleksi, ruang_kuliah] = await Promise.all([
      prisma.periode_pendaftaran.findMany({
         select: {
            id: true,
            tanggal_mulai: true,
            periode: { select: { nama: true } },
            gelombang: { select: { nama: true } },
            jalur_pendaftaran: { select: { nama: true } },
            seleksi_pendaftaran: {
               select: { id: true, urutan: true, jenis_seleksi: { select: { kode: true, nama: true, menggunakan_ruangan: true } } },
               orderBy: { urutan: "asc" },
            },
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

import { Prisma, PrismaClient } from "../../../../../generated/prisma/client";
import { DateHelper } from "../../../helpers/date";

export type ProgramStudiDataPayload = {
   kuota: number | null;
   prefix_nim: number;
   jumlah_urut_nim: number;
   user_modified?: string | null;
};

const selectFields = {
   id: true,
   id_periode_pendaftaran: true,
   id_jenis_program_periode_pendaftaran: true,
   id_program_studi: true,
   kuota: true,
   prefix_nim: true,
   jumlah_urut_nim: true,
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
   program_studi: { select: { id: true, kode: true, nama: true, tingkat_pend: { select: { jenjang: true } } } },
   jenis_program_periode_pendaftaran: {
      select: {
         id: true,
         id_jenis_program: true,
         jenis_program: { select: { id: true, kode: true, nama: true } },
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
   },
) => {
   const where: Prisma.program_studi_pendaftaranWhereInput = {
      ...(filter.id_periode_pendaftaran ? { id_periode_pendaftaran: filter.id_periode_pendaftaran } : {}),
      ...(filter.search
         ? {
              program_studi: {
                 OR: [
                    { kode: { contains: filter.search, mode: "insensitive" } },
                    { nama: { contains: filter.search, mode: "insensitive" } },
                 ],
              },
           }
         : {}),
   };

   const queries = {
      data: prisma.program_studi_pendaftaran.findMany({
         where,
         take: filter.take,
         skip: filter.skip,
         select: selectFields,
         // `id_periode_pendaftaran` menjaga baris satu periode tetap berurutan, karena tabel dikelompokkan per periode.
         orderBy: [
            { periode_pendaftaran: { tanggal_mulai: "desc" } },
            { id_periode_pendaftaran: "asc" },
            { jenis_program_periode_pendaftaran: { jenis_program: { nama: "asc" } } },
            { program_studi: { nama: "asc" } },
         ],
      }),
      total: prisma.program_studi_pendaftaran.count({ where }),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

/** Pilihan filter: periode pendaftaran yang sudah punya program studi, terbaru lebih dulu. */
export const getFormOptionsRepository = async (prisma: PrismaClient) => {
   const periodePendaftaran = await prisma.periode_pendaftaran.findMany({
      where: { program_studi_pendaftaran: { some: {} } },
      select: {
         id: true,
         tanggal_mulai: true,
         periode: { select: { nama: true } },
         gelombang: { select: { nama: true } },
         jalur_pendaftaran: { select: { nama: true } },
      },
      orderBy: [{ tanggal_mulai: "desc" }, { id: "asc" }],
   });

   return { periode_pendaftaran: periodePendaftaran };
};

/** Mengembalikan jumlah baris yang diperbarui (0 jika id tidak ditemukan). */
export const updateRepository = async (prisma: PrismaClient, id: string, payload: ProgramStudiDataPayload) => {
   const { count } = await prisma.program_studi_pendaftaran.updateMany({
      where: { id },
      data: { ...payload, update_at: DateHelper.now() },
   });

   return count;
};

/** Mengembalikan jumlah baris yang dihapus (0 jika id tidak ditemukan). */
export const deleteRepository = async (prisma: PrismaClient, id: string) => {
   const { count } = await prisma.program_studi_pendaftaran.deleteMany({
      where: { id },
   });

   return count;
};

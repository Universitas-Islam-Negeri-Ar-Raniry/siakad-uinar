import type { PrismaClient } from "../../../../generated/prisma/client";
import type { AplikasiInternalBody } from "./schema";

const pilihan = { id: true, nama: true, penanggung_jawab: true, izin: true, batas_per_menit: true, aktif: true } as const;

export const getAllRepository = async (prisma: PrismaClient, take: number, skip: number) => {
   const [data, total] = await Promise.all([
      prisma.api_klien.findMany({ take, skip, select: pilihan, orderBy: { nama: "asc" } }),
      prisma.api_klien.count(),
   ]);

   return { data, total };
};

export const getByIdRepository = (prisma: PrismaClient, id: string) =>
   prisma.api_klien.findUnique({
      where: { id },
      select: {
         ...pilihan,
         // Kolom hash sengaja tidak diambil. kunci_terenkripsi hanya dipakai service untuk mengisi bisa_dilihat.
         api_kunci: {
            select: {
               id: true,
               awalan: true,
               kunci_terenkripsi: true,
               kedaluwarsa_pada: true,
               dicabut_pada: true,
               terakhir_dipakai: true,
               create_at: true,
            },
            orderBy: { create_at: "desc" },
         },
      },
   });

export const getLogAksesRepository = async (prisma: PrismaClient, idKlien: string, take: number, skip: number) => {
   const where = { id_klien: idKlien };
   const [data, total] = await Promise.all([
      prisma.api_log_akses.findMany({
         where,
         take,
         skip,
         select: { id: true, waktu: true, awalan: true, endpoint: true, kode_respons: true, durasi_ms: true, ip: true },
         // id menjaga urutan tetap sama antarhalaman bila waktunya persis sama.
         orderBy: [{ waktu: "desc" }, { id: "desc" }],
      }),
      prisma.api_log_akses.count({ where }),
   ]);

   return { data, total };
};

export const checkDuplicateNamaRepository = (prisma: PrismaClient, nama: string, idLama?: string) =>
   prisma.api_klien.count({ where: { nama: { equals: nama, mode: "insensitive" }, ...(idLama && { id: { not: idLama } }) } });

export const createRepository = (prisma: PrismaClient, payload: AplikasiInternalBody, username?: string) =>
   prisma.api_klien.create({ data: { ...payload, user_modified: username }, select: { id: true } });

/** Mengembalikan jumlah baris yang berubah; 0 berarti aplikasi tidak ditemukan. */
export const updateRepository = async (prisma: PrismaClient, id: string, payload: AplikasiInternalBody, username?: string) => {
   const { count } = await prisma.api_klien.updateMany({
      where: { id },
      data: { ...payload, update_at: new Date(), user_modified: username },
   });

   return count;
};

/** Terpisah dari updateRepository, supaya menyimpan form lama tidak mengaktifkan lagi aplikasi yang dinonaktifkan. */
export const updateStatusRepository = async (prisma: PrismaClient, id: string, aktif: "IYA" | "TIDAK", username?: string) => {
   const { count } = await prisma.api_klien.updateMany({
      where: { id },
      data: { aktif, update_at: new Date(), user_modified: username },
   });

   return count;
};

type KunciBaru = {
   awalan: string;
   hash: string;
   kunci_terenkripsi: string;
   kedaluwarsa_pada: Date | null;
   user_modified?: string;
};

/**
 * Baris aplikasi dikunci lebih dulu, supaya dua permintaan bersamaan tidak sama-sama lolos hitungan.
 * Raw SQL: Prisma tidak punya FOR UPDATE. Isolasi Serializable bukan pengganti yang setara, karena permintaan
 * bersamaan akan gagal dan harus diulang, bukan menunggu. `idKlien` dikirim sebagai parameter.
 */
export const createKunciRepository = (prisma: PrismaClient, idKlien: string, kunci: KunciBaru, maksAktif: number) =>
   prisma.$transaction(async (tx): Promise<"BERHASIL" | "TIDAK_ADA" | "PENUH"> => {
      const klien = await tx.$queryRaw<{ id: string }[]>`SELECT id::text FROM api_klien WHERE id = ${idKlien}::uuid FOR UPDATE`;

      if (klien.length === 0) return "TIDAK_ADA";

      const aktif = await tx.api_kunci.count({
         where: {
            id_klien: idKlien,
            dicabut_pada: null,
            OR: [{ kedaluwarsa_pada: null }, { kedaluwarsa_pada: { gt: new Date() } }],
         },
      });

      if (aktif >= maksAktif) return "PENUH";

      await tx.api_kunci.create({ data: { ...kunci, id_klien: idKlien }, select: { id: true } });

      return "BERHASIL";
   });

export const getKunciTerenkripsiRepository = (prisma: PrismaClient, idKlien: string, idKunci: string) =>
   prisma.api_kunci.findFirst({
      where: { id: idKunci, id_klien: idKlien },
      select: { awalan: true, kunci_terenkripsi: true },
   });

export const cabutKunciRepository = async (prisma: PrismaClient, idKlien: string, idKunci: string, username?: string) => {
   const ada = await prisma.api_kunci.count({ where: { id: idKunci, id_klien: idKlien } });

   if (ada === 0) return false;

   // Syarat dicabut_pada null menjaga waktu pencabutan pertama. Isi key dihapus karena tidak dibutuhkan lagi.
   await prisma.api_kunci.updateMany({
      where: { id: idKunci, id_klien: idKlien, dicabut_pada: null },
      data: { dicabut_pada: new Date(), kunci_terenkripsi: null, user_modified: username },
   });

   return true;
};

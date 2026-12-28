import { Prisma, PrismaClient } from "../../../../generated/prisma/client";

type Db = PrismaClient | Prisma.TransactionClient;

/** Pesan baku saat kuesioner atau pilihannya sudah dijawab pendaftar. */
export const PESAN_KUESIONER_DIJAWAB = "Kuesioner sudah dijawab pendaftar dan tidak dapat dihapus.";

/** Baris prodi pendaftaran sudah dipakai konfirmasi daftar ulang (sumber prefix NIM). */
export const prodiDirujukDaftarUlang = async (prisma: Db, id_program_studi_pendaftaran: string) =>
   (await prisma.daftar_ulang_pendaftar.count({ where: { id_program_studi_pendaftaran } })) > 0;

/** Periode sudah punya data daftar ulang. */
export const periodePunyaDaftarUlang = async (prisma: Db, id_periode_pendaftaran: string) =>
   (await prisma.daftar_ulang_pendaftar.count({ where: { pendaftar: { id_periode_pendaftaran } } })) > 0;

/** Kuesioner sudah dijawab oleh pendaftar periode tertentu. */
export const kuesionerDijawabDiPeriode = async (prisma: Db, id_periode_pendaftaran: string, id_kuesioner_pmb: string) =>
   (await prisma.jawaban_kuesioner_pendaftar.count({ where: { id_kuesioner_pmb, pendaftar: { id_periode_pendaftaran } } })) > 0;

/** Kuesioner sudah dijawab pendaftar mana pun. */
export const kuesionerDijawab = async (prisma: Db, id_kuesioner_pmb: string) =>
   (await prisma.jawaban_kuesioner_pendaftar.count({ where: { id_kuesioner_pmb } })) > 0;

/** Pilihan jawaban sudah dipilih pendaftar. */
export const pilihanDijawab = async (prisma: Db, id_pilihan: string) =>
   (await prisma.jawaban_kuesioner_pendaftar.count({ where: { id_pilihan_jawaban_kuesioner_pmb: id_pilihan } })) > 0;

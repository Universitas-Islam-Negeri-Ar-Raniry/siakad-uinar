import type { FastifyBaseLogger } from "fastify";
import type { PrismaClient } from "../../../generated/prisma/client";

export const HARI_SIMPAN_LOG = 90;

const SATU_HARI_MS = 86_400_000;

export const batasHapus = (sekarang: Date) => new Date(sekarang.getTime() - HARI_SIMPAN_LOG * SATU_HARI_MS);

export const bersihkanLogAkses = async (prisma: PrismaClient, sekarang: Date) => {
   const { count } = await prisma.api_log_akses.deleteMany({ where: { waktu: { lt: batasHapus(sekarang) } } });

   return count;
};

export const startBersihkanLogAksesWorker = async (prisma: PrismaClient, logger: FastifyBaseLogger) => {
   const jalankan = async () => {
      try {
         const jumlah = await bersihkanLogAkses(prisma, new Date());
         logger.info({ jumlah }, "catatan akses API: pembersihan selesai");
      } catch (error) {
         logger.error({ error: (error as Error).message }, "catatan akses API: pembersihan gagal");
      }
   };

   await jalankan();
   setInterval(() => void jalankan(), SATU_HARI_MS).unref();
};

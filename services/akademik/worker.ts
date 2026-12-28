/* eslint-disable unicorn/prefer-top-level-await */

import "dotenv/config";
import Fastify from "fastify";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../../generated/prisma/client";
import { startKelasKuliahWorker } from "./workers/kelas-kuliah.worker";
import { startRosterPerkuliahanWorker } from "./workers/roster-perkuliahan.worker";
import { startStatusSemesterWorker } from "./workers/status-semester-mahasiswa.worker";
import { startMahasiswaLulusDOWorker } from "./workers/mahasiswa-lulus-do.worker";
import { startStatistikKtwWorker } from "./workers/statistik-ktw.worker";
import { startKRSMahasiswaWorker } from "./workers/krs-mahasiswa.worker";
import { startNilaiMahasiswaWorker } from "./workers/nilai-mahasiswa.worker";
import { startMatakuliahWorker } from "./workers/matakuliah.worker";
import { startKurikulumProdiWorker } from "./workers/kurikulum-program-studi.worker";
import { startMatakuliahKurikulumProdiWorker } from "./workers/matakuliah-kurikulum.worker";
import { startMatakuliahPrasyaratKurikulumProdiWorker } from "./workers/matakuliah-kurikulum-prasyarat.worker";
import { publishToQueue } from "./helpers/rabbitmq.helper";
import { startPemutihanNilaiWorker } from "./workers/pemutihan-nilai.worker";
import helmet from "@fastify/helmet";
import cors from "@fastify/cors";

declare global {
   interface BigInt {
      toJSON: () => string;
   }
}

// eslint-disable-next-line no-extend-native
BigInt.prototype.toJSON = function () {
   return this.toString();
};

const fastify = Fastify({
   logger: {
      level: "info",
      transport: {
         target: "pino-pretty",
         options: {
            translateTime: "HH:MM:ss Z",
            ignore: "pid,hostname",
         },
      },
   },
});

function normalizeDecimal(value: unknown): unknown {
   if (Array.isArray(value)) {
      return value.map(normalizeDecimal);
   }

   if (value instanceof Date) {
      return isNaN(value.getTime()) ? null : value.toISOString();
   }

   if (value && typeof value === "object") {
      if ("toNumber" in value && typeof (value as any).toNumber === "function") {
         return (value as any).toNumber();
      }

      return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, normalizeDecimal(v)]));
   }

   return value;
}

async function recoverStuckSyncJobs(prisma: PrismaClient): Promise<void> {
   const stuckJobs = await prisma.sync_job.findMany({
      where: { status: { in: ["queued", "processing"] } },
      select: { id: true, type: true, username: true },
   });

   if (stuckJobs.length === 0) return;

   fastify.log.warn(`[Recovery] Ditemukan ${stuckJobs.length} job tersangkut, memicu ulang...`);

   for (const job of stuckJobs) {
      await publishToQueue(`sync-${job.type}`, { jobId: job.id, username: job.username });
      fastify.log.info(`[Recovery] Job ${job.id} (${job.type}) di-requeue.`);
   }
}

async function main() {
   const allowedOrigins = process.env.ALLOWED_ORIGINS?.split(",") || [];

   // Security
   await fastify.register(helmet);

   await fastify.register(cors, {
      origin: (origin, cb) => {
         if (!origin || allowedOrigins.includes(origin)) {
            cb(null, true);
         } else {
            cb(new Error("Not allowed"), false);
         }
      },
      credentials: true,
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
   });

   const connectionString = process.env.DATABASE_URL!;
   const adapter = new PrismaPg({ connectionString });

   const prisma = new PrismaClient({
      adapter,
      log: ["warn", "error"],
   }).$extends({
      query: {
         $allModels: {
            async $allOperations({ args, query }: { args: any; query: any }) {
               const result = await query(args);
               return normalizeDecimal(result);
            },
         },
      },
   }) as unknown as PrismaClient;

   await prisma.$connect();

   fastify.get("/health", async () => ({
      status: "ok",
      timestamp: new Date().toISOString(),
   }));

   const port = Number.parseInt(process.env.WORKER_PORT || "3001", 10);
   const host = process.env.WORKER_HOST || "0.0.0.0";

   try {
      await fastify.listen({ port, host });
      fastify.log.info(`Worker server running at http://${host}:${port}`);

      const workers = [
         startKelasKuliahWorker,
         startRosterPerkuliahanWorker,
         startStatusSemesterWorker,
         startMahasiswaLulusDOWorker,
         startStatistikKtwWorker,
         startKRSMahasiswaWorker,
         startNilaiMahasiswaWorker,
         startMatakuliahWorker,
         startKurikulumProdiWorker,
         startMatakuliahKurikulumProdiWorker,
         startMatakuliahPrasyaratKurikulumProdiWorker,
         startPemutihanNilaiWorker,
      ];

      for (const startWorker of workers) {
         startWorker(prisma).catch((err) => {
            fastify.log.error(err, "[Worker] Gagal memulai worker");
         });
      }

      await recoverStuckSyncJobs(prisma);
   } catch (err) {
      fastify.log.error(err);
      process.exit(1);
   }
}

main().catch((err) => {
   console.error(err);
   process.exit(1);
});

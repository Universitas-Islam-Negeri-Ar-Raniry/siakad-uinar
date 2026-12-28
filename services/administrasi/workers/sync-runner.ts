import { randomUUID } from "node:crypto";
import type { FastifyBaseLogger } from "fastify";
import { publishToQueue, startQueueConsumer } from "../helpers/rabbitmq.helper";
import { forgetByPattern } from "../helpers/redis/cache";
import { LOCK_TTL_MS, type SyncControl, type SyncJob, type SyncState } from "../modules/sinkron-data/sync-state";

/**
 * Pengendali bersama untuk semua sinkronisasi: lock, pause/cancel, status akhir, dan pemulihan job tertinggal.
 * Tiap sinkronisasi hanya menyediakan `createRun`, yaitu cara mengambil dan menyimpan datanya.
 */

/** Seberapa sering worker memeriksa permintaan pause/cancel dari API. */
const CONTROL_POLL_MS = 1000;
/** Seberapa sering progres dicetak ke log worker. */
const PROGRESS_LOG_MS = 10_000;

/** Dilempar saat sumber data sedang tidak bisa dipakai: job dijeda supaya bisa dilanjutkan dari halaman terakhir. */
export class SyncPausedError extends Error {}

export type SyncRun = { persist: () => Promise<void>; run: () => Promise<void> };

type SyncWorkerOptions = {
   state: SyncState;
   label: string;
   logger: FastifyBaseLogger;
   createRun: (context: { signal: AbortSignal; job: SyncJob; donePages: Set<number> }) => SyncRun;
   completedMessage: (job: SyncJob) => string;
   /** Cache yang dihapus bila ada data tersimpan. */
   cachePatterns: string[];
};

export const sleep = (ms: number, signal: AbortSignal) =>
   new Promise<void>((resolve) => {
      const timer = setTimeout(resolve, ms);
      signal.addEventListener("abort", () => {
         clearTimeout(timer);
         resolve();
      });
   });

const numberFormat = new Intl.NumberFormat("id-ID");

const formatDuration = (ms: number) => {
   const totalMinutes = Math.round(ms / 60_000);
   const hours = Math.floor(totalMinutes / 60);
   const minutes = totalMinutes % 60;
   return hours > 0 ? `${hours} jam ${minutes} menit` : `${minutes} menit`;
};

/** Mencetak progres berkala: halaman, data, laju per menit, perkiraan sisa waktu, dan key aktif. */
const startProgressLog = (job: SyncJob, label: string, logger: FastifyBaseLogger) => {
   let lastPage = job.done_page;
   let lastAt = Date.now();

   return setInterval(() => {
      const now = Date.now();
      const pagesPerMinute = ((job.done_page - lastPage) / (now - lastAt)) * 60_000;
      lastPage = job.done_page;
      lastAt = now;

      const percent = job.total_page > 0 ? ((job.done_page / job.total_page) * 100).toFixed(1) : "0.0";
      const remaining = job.total_page - job.done_page;
      const eta = pagesPerMinute > 0 ? formatDuration((remaining / pagesPerMinute) * 60_000) : "-";
      const state = job.message ?? (job.waiting_rate_limit ? "menunggu rate limit" : "berjalan");

      const key = job.active_key ? ` · key ${job.active_key} (${job.key_index}/${job.key_count})` : "";

      logger.info(
         `sinkron ${label}: halaman ${numberFormat.format(job.done_page)}/${numberFormat.format(job.total_page)} (${percent}%) · ` +
            `${numberFormat.format(job.saved_data)}/${numberFormat.format(job.total_data)} data · ` +
            `${pagesPerMinute.toFixed(0)} hal/menit · sisa ±${eta}${key} · ${state}`,
      );
   }, PROGRESS_LOG_MS);
};

const processSync = async ({ state, label, logger, createRun, completedMessage, cachePatterns }: SyncWorkerOptions) => {
   const token = randomUUID();

   if (!(await state.acquireLock(token))) {
      logger.info(`sinkron ${label}: sudah diproses worker lain, pesan diabaikan`);
      return;
   }

   const abortController = new AbortController();
   let stopReason: SyncControl | null = null;
   let lastLockRefresh = Date.now();

   // Membaca permintaan pause/cancel dari API dan memperpanjang lock selama proses hidup.
   const controlTimer = setInterval(() => {
      void (async () => {
         try {
            const control = await state.readControl();
            if (control && !stopReason) {
               stopReason = control;
               abortController.abort();
            }
            if (Date.now() - lastLockRefresh >= LOCK_TTL_MS / 3) {
               lastLockRefresh = Date.now();
               if (!(await state.refreshLock(token))) {
                  logger.error(`sinkron ${label}: lock hilang, proses dihentikan`);
                  stopReason ??= "pause";
                  abortController.abort();
               }
            }
         } catch (error) {
            logger.error({ error: (error as Error).message }, `sinkron ${label}: gagal membaca kontrol dari Redis`);
         }
      })();
   }, CONTROL_POLL_MS);

   try {
      const job = await state.readJob();

      if (job.status !== "queued" && job.status !== "processing") {
         logger.info({ status: job.status }, `sinkron ${label}: status bukan antrean, pesan diabaikan`);
         return;
      }

      // Pause/cancel yang dikirim saat job masih di antrean.
      const pending = await state.readControl();
      if (pending) {
         job.status = pending === "pause" ? "paused" : "cancelled";
         job.message = pending === "pause" ? "Sinkronisasi dijeda" : "Sinkronisasi dibatalkan";
         if (pending === "cancel") job.finished_at = new Date().toISOString();
         await state.writeJob(job);
         return;
      }

      const donePages = await state.readDonePages();
      const run = createRun({ signal: abortController.signal, job, donePages });
      job.status = "processing";
      job.message = null;
      job.finished_at = null;
      job.done_page = donePages.size;
      await run.persist();

      logger.info({ done_page: job.done_page, total_page: job.total_page }, `sinkron ${label}: mulai diproses worker`);

      const progressTimer = startProgressLog(job, label, logger);
      try {
         await run.run();

         if (stopReason === "pause") {
            job.status = "paused";
            job.message = "Sinkronisasi dijeda";
         } else if (stopReason === "cancel") {
            job.status = "cancelled";
            job.message = "Sinkronisasi dibatalkan";
         } else if (job.failed_pages.length > 0) {
            job.status = "failed";
            job.message = `${job.failed_pages.length} halaman gagal diunduh`;
         } else {
            job.status = "completed";
            job.message = completedMessage(job);
         }
      } catch (error) {
         abortController.abort();
         if (error instanceof SyncPausedError) {
            // Jeda (bukan gagal) agar bisa dilanjutkan dari halaman terakhir.
            job.status = "paused";
            job.message = error.message;
            logger.warn({ error: error.message }, `sinkron ${label}: dijeda`);
         } else {
            job.status = "failed";
            job.message = (error as Error).message;
            logger.error({ error: (error as Error).message }, `sinkron ${label} gagal`);
         }
      } finally {
         clearInterval(progressTimer);
      }

      if (job.status !== "paused") job.finished_at = new Date().toISOString();
      job.waiting_rate_limit = false;
      await run.persist();

      if (job.saved_data > 0) {
         const invalidations = await Promise.allSettled(cachePatterns.map(forgetByPattern));

         for (const invalidation of invalidations) {
            if (invalidation.status === "rejected") {
               logger.error(
                  { error: invalidation.reason instanceof Error ? invalidation.reason.message : String(invalidation.reason) },
                  `sinkron ${label}: gagal menghapus cache terkait`,
               );
            }
         }
      }

      logger.info({ status: job.status, done_page: job.done_page, saved_data: job.saved_data }, `sinkron ${label}: selesai diproses worker`);
   } finally {
      clearInterval(controlTimer);
      await state.clearControl();
      await state.releaseLock(token);
   }
};

/** Seberapa sering worker memeriksa job yang tertinggal (lock worker lama baru lepas setelah LOCK_TTL_MS). */
const RECOVERY_INTERVAL_MS = 30_000;

/** Mengantrekan ulang job berstatus "processing" yang tidak dipegang worker mana pun (worker mati di tengah proses). */
const recoverSync = async ({ state, label, logger }: SyncWorkerOptions) => {
   try {
      const job = await state.readJob();
      if (job.status === "processing" && !(await state.isLocked())) {
         await publishToQueue(state.queue, { type: state.nama });
         logger.warn({ status: job.status }, `sinkron ${label}: job tertinggal di-requeue`);
      }
   } catch (error) {
      logger.error({ error: (error as Error).message }, `sinkron ${label}: gagal memeriksa job tertinggal`);
   }
};

export const startSyncWorker = async (options: SyncWorkerOptions) => {
   const { state, label, logger } = options;

   await startQueueConsumer({
      queue: state.queue,
      onMessage: async (msg, channel) => {
         // Ack di awal: proses bisa berjalan puluhan menit, dan progres sudah dijaga Redis.
         channel.ack(msg);

         try {
            await processSync(options);
         } catch (error) {
            logger.error({ error: (error as Error).message }, `sinkron ${label}: error tidak terduga di worker`);
         }
      },
   });

   await recoverSync(options);
   setInterval(() => void recoverSync(options), RECOVERY_INTERVAL_MS);
};

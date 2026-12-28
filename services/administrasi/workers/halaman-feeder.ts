import type { FastifyBaseLogger } from "fastify";
import { FeederLoginError } from "../helpers/feeder";
import type { SyncJob, SyncState } from "../modules/sinkron-data/sync-state";
import { sleep, SyncPausedError } from "./sync-runner";

const CONCURRENCY = 2;
const MAX_RETRY = 4;
const RETRY_DELAY_MS = 2000;
/** Setelah sekian halaman gagal berturut-turut, Feeder dianggap mati dan sinkronisasi dijeda. */
const MAX_GAGAL_BERTURUT = 3;

type Opsi = {
   state: SyncState;
   job: SyncJob;
   donePages: Set<number>;
   signal: AbortSignal;
   logger: FastifyBaseLogger;
   label: string;
   persist: () => Promise<void>;
   /** Mengambil dan menyimpan satu halaman (mulai dari 1), lalu mengembalikan jumlah data tersimpan. */
   simpanHalaman: (page: number) => Promise<number>;
   retryDelayMs?: number;
};

/** Memproses semua halaman yang belum selesai. `job.total_page` harus sudah terisi. */
export const prosesSemuaHalaman = async (opsi: Opsi) => {
   const { state, job, donePages, signal, logger, label, persist, simpanHalaman, retryDelayMs = RETRY_DELAY_MS } = opsi;
   let gagalBerturut = 0;

   /** false berarti halaman gagal setelah semua percobaan. */
   const prosesHalaman = async (page: number): Promise<boolean> => {
      for (let attempt = 1; attempt <= MAX_RETRY && !signal.aborted; attempt++) {
         try {
            // Ditunggu dulu: `+= await` membaca nilai lama sebelum menunggu, sehingga hitungan worker paralel hilang.
            const tersimpan = await simpanHalaman(page);
            job.saved_data += tersimpan;
            donePages.add(page);
            job.done_page = donePages.size;
            await state.addDonePage(page);
            await persist();

            return true;
         } catch (error) {
            if (error instanceof FeederLoginError) throw error;
            if (signal.aborted) break;
            logger.warn({ page, attempt, error: (error as Error).message }, `sinkron ${label}: halaman gagal`);
            if (attempt < MAX_RETRY) await sleep(retryDelayMs * attempt, signal);
         }
      }

      return false;
   };

   job.failed_pages = [];
   await persist();

   const antrean = Array.from({ length: job.total_page }, (_, i) => i + 1).filter((page) => !donePages.has(page));

   const workers = Array.from({ length: CONCURRENCY }, async () => {
      while (!signal.aborted && gagalBerturut < MAX_GAGAL_BERTURUT && antrean.length > 0) {
         const page = antrean.shift() as number;
         const berhasil = await prosesHalaman(page);

         if (berhasil) {
            gagalBerturut = 0;
         } else if (!signal.aborted) {
            gagalBerturut++;
            job.failed_pages.push(page);
         }
      }
   });

   await Promise.all(workers);

   if (gagalBerturut >= MAX_GAGAL_BERTURUT) {
      throw new SyncPausedError("Beberapa halaman gagal berturut-turut. Sinkronisasi dijeda; lanjutkan setelah Feeder normal.");
   }
};

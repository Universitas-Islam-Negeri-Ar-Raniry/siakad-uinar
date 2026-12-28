import type { FastifyBaseLogger } from "fastify";
import type { PrismaClient } from "../../../generated/prisma/client";
import { lengkapiReferensiLama } from "../../lib/referensi-lama";
import { buatKlienFeeder } from "../helpers/feeder";
import { petakanReferensi, petakanWilayah, type BarisFeeder } from "../modules/sinkron-data/referensi";
import { simpanReferensiRepository, simpanWilayahRepository } from "../modules/sinkron-data/referensi.repository";
import { daftarSinkronReferensi, type SinkronReferensi, type SyncJob } from "../modules/sinkron-data/sync-state";
import { prosesSemuaHalaman } from "./halaman-feeder";
import { startSyncWorker, type SyncRun } from "./sync-runner";

const PER_PERMINTAAN = 20_000;

/** Menyinkronkan satu tabel referensi. Seluruh isinya dihitung sebagai satu halaman. */
export class ReferensiSyncRun implements SyncRun {
   private readonly feeder = buatKlienFeeder();

   constructor(
      private readonly item: SinkronReferensi,
      private readonly prisma: PrismaClient,
      private readonly logger: FastifyBaseLogger,
      private readonly signal: AbortSignal,
      readonly job: SyncJob,
      private readonly donePages: Set<number>,
      private readonly retryDelayMs?: number,
   ) {}

   persist = async () => {
      try {
         await this.item.state.writeJob(this.job);
      } catch (error) {
         this.logger.error({ error: (error as Error).message }, `sinkron ${this.item.label}: gagal menyimpan status ke Redis`);
      }
   };

   private ambilSemua = async (act: string, kolomId: string) => {
      const semua: BarisFeeder[] = [];

      for (;;) {
         const params = { order: `${kolomId} asc`, limit: PER_PERMINTAAN, offset: semua.length };
         const data = await this.feeder.minta<BarisFeeder[]>(act, params, this.signal);
         semua.push(...data);
         if (data.length < PER_PERMINTAAN) break;
      }
      if (semua.length === 0) throw new Error(`${act} tidak mengembalikan data`);

      return semua;
   };

   private simpanHalaman = async () => {
      const { prisma, job, ambilSemua } = this;
      const { sumber } = this.item;
      const data = await ambilSemua(sumber.act, sumber.id);
      job.total_data = data.length;

      return sumber.tabel === "wilayah"
         ? await simpanWilayahRepository(prisma, petakanWilayah(data))
         : await simpanReferensiRepository(prisma, sumber.tabel, lengkapiReferensiLama(sumber.tabel, petakanReferensi(data, sumber)));
   };

   run = async () => {
      const { item, job, donePages, signal, logger, persist, simpanHalaman, retryDelayMs } = this;
      const { state, label } = item;
      job.total_page = 1;

      await prosesSemuaHalaman({ state, job, donePages, signal, logger, label, persist, simpanHalaman, retryDelayMs });
   };
}

const formatAngka = new Intl.NumberFormat("id-ID");

export const pesanSelesai = ({ saved_data, total_data }: SyncJob) =>
   saved_data > 0 ? `Dari ${formatAngka.format(total_data)} data di Feeder` : "Semua data sudah sama dengan Feeder";

// Nama referensi tampil di hampir semua modul yang memakai cache.
const POLA_CACHE = [
   "GET:/referensi*",
   "GET:/pendaftar*",
   "GET:/portal*",
   "GET:/pengaturan*",
   "GET:/seleksi*",
   "GET:/kelulusan*",
   "GET:/dashboard*",
   "GET:/data-pelengkap*",
   "GET:/perkuliahan*",
   "GET:/kemahasiswaan*",
   "GET:/penawaran-mbkm*",
   "GET:/aktivitas-mbkm*",
   "GET:/kampus-merdeka*",
];

export const startSinkronReferensiWorker = async (prisma: PrismaClient, logger: FastifyBaseLogger) => {
   // Berurutan supaya semuanya memakai satu koneksi RabbitMQ, bukan membuka 18 koneksi sekaligus.
   for (const item of daftarSinkronReferensi) {
      await startSyncWorker({
         state: item.state,
         label: item.label,
         logger,
         createRun: ({ signal, job, donePages }) => new ReferensiSyncRun(item, prisma, logger, signal, job, donePages),
         completedMessage: pesanSelesai,
         cachePatterns: POLA_CACHE,
      });
   }
};

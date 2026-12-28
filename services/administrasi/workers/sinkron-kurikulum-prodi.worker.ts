import type { FastifyBaseLogger } from "fastify";
import type { PrismaClient } from "../../../generated/prisma/client";
import { ringkasKurikulumProdi, type SevimaKurikulum } from "../modules/sinkron-data/kurikulum-prodi";
import { getReferensiKurikulumRepository, tambahKurikulumProdiRepository } from "../modules/sinkron-data/kurikulum-prodi.repository";
import { kurikulumProdiState, type SyncJob } from "../modules/sinkron-data/sync-state";
import { prosesSemuaHalamanSevima } from "./halaman-sevima";
import { startSyncWorker, type SyncRun } from "./sync-runner";

const LABEL = "kurikulum prodi";

export class KurikulumProdiSyncRun implements SyncRun {
   constructor(
      private readonly prisma: PrismaClient,
      private readonly logger: FastifyBaseLogger,
      private readonly signal: AbortSignal,
      readonly job: SyncJob,
      private readonly donePages: Set<number>,
      private readonly jedaRequestMs?: number,
   ) {}

   persist = async () => {
      try {
         await kurikulumProdiState.writeJob(this.job);
      } catch (error) {
         this.logger.error({ error: (error as Error).message }, `sinkron ${LABEL}: gagal menyimpan status ke Redis`);
      }
   };

   private catatTidakDikenal = (kode: string[]) => {
      const baru = kode.filter((item) => !this.job.tidak_dikenal.includes(item));
      if (baru.length === 0) return;

      this.job.tidak_dikenal.push(...baru);
      this.logger.warn({ kode: baru }, `sinkron ${LABEL}: kode tidak dikenal dilewati`);
   };

   run = async () => {
      const { prisma, logger, signal, job, donePages, persist, jedaRequestMs } = this;
      const referensi = await getReferensiKurikulumRepository(prisma);

      await prosesSemuaHalamanSevima<SevimaKurikulum>({
         prisma,
         state: kurikulumProdiState,
         job,
         donePages,
         signal,
         logger,
         label: LABEL,
         endpoint: "kurikulum",
         persist,
         simpanHalaman: async (data) => {
            const { kurikulum, tidakDikenal } = ringkasKurikulumProdi(data, referensi);
            this.catatTidakDikenal(tidakDikenal);

            return await tambahKurikulumProdiRepository(prisma, kurikulum, job.started_by);
         },
         jedaRequestMs,
      });
   };
}

const MAKS_KODE_DITAMPILKAN = 10;

export const pesanSelesai = ({ saved_data, tidak_dikenal }: SyncJob) => {
   const ditambahkan = saved_data > 0 ? `${saved_data} kurikulum prodi baru ditambahkan` : "Tidak ada kurikulum prodi baru";
   if (tidak_dikenal.length === 0) return ditambahkan;

   const kode = tidak_dikenal.slice(0, MAKS_KODE_DITAMPILKAN).join(", ");
   return `${ditambahkan}. ${tidak_dikenal.length} kode tidak dikenal dilewati: ${kode}${tidak_dikenal.length > MAKS_KODE_DITAMPILKAN ? ", …" : ""}`;
};

export const startSinkronKurikulumProdiWorker = (prisma: PrismaClient, logger: FastifyBaseLogger) =>
   startSyncWorker({
      state: kurikulumProdiState,
      label: LABEL,
      logger,
      createRun: ({ signal, job, donePages }) => new KurikulumProdiSyncRun(prisma, logger, signal, job, donePages),
      completedMessage: pesanSelesai,
      cachePatterns: ["GET:/perkuliahan/kurikulum/*"],
   });

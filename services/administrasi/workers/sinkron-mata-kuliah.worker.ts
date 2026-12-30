import type { FastifyBaseLogger } from "fastify";
import type { PrismaClient } from "../../../generated/prisma/client";
import { petakanMataKuliah, type SevimaMataKuliah } from "../modules/sinkron-data/mata-kuliah";
import { getReferensiMataKuliahRepository, tambahMataKuliahRepository } from "../modules/sinkron-data/mata-kuliah.repository";
import { mataKuliahState, type SyncJob } from "../modules/sinkron-data/sync-state";
import { prosesSemuaHalamanSevima } from "./halaman-sevima";
import { startSyncWorker, type SyncRun } from "./sync-runner";

const LABEL = "mata kuliah";

export class MataKuliahSyncRun implements SyncRun {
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
         await mataKuliahState.writeJob(this.job);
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
      const referensi = await getReferensiMataKuliahRepository(prisma);

      await prosesSemuaHalamanSevima<SevimaMataKuliah>({
         prisma,
         state: mataKuliahState,
         job,
         donePages,
         signal,
         logger,
         label: LABEL,
         endpoint: "mata-kuliah",
         persist,
         simpanHalaman: async (data) => {
            const { mataKuliah, tidakDikenal } = petakanMataKuliah(data, referensi);
            this.catatTidakDikenal(tidakDikenal);

            return await tambahMataKuliahRepository(prisma, mataKuliah, job.started_by);
         },
         jedaRequestMs,
      });
   };
}

const MAKS_KODE_DITAMPILKAN = 10;
const formatAngka = new Intl.NumberFormat("id-ID");

export const pesanSelesai = ({ saved_data, tidak_dikenal }: SyncJob) => {
   const ditambahkan = saved_data > 0 ? `${formatAngka.format(saved_data)} mata kuliah baru ditambahkan` : "Tidak ada mata kuliah baru";
   if (tidak_dikenal.length === 0) return ditambahkan;

   const kode = tidak_dikenal.slice(0, MAKS_KODE_DITAMPILKAN).join(", ");
   return `${ditambahkan}. ${tidak_dikenal.length} kode tidak dikenal dilewati: ${kode}${tidak_dikenal.length > MAKS_KODE_DITAMPILKAN ? ", …" : ""}`;
};

export const startSinkronMataKuliahWorker = (prisma: PrismaClient, logger: FastifyBaseLogger) =>
   startSyncWorker({
      state: mataKuliahState,
      label: LABEL,
      logger,
      createRun: ({ signal, job, donePages }) => new MataKuliahSyncRun(prisma, logger, signal, job, donePages),
      completedMessage: pesanSelesai,
      cachePatterns: ["GET:/perkuliahan/*"],
   });

import type { FastifyBaseLogger } from "fastify";
import type { PrismaClient } from "../../../generated/prisma/client";
import { petakanMataKuliahKurikulum, type SevimaMataKuliahKurikulum } from "../modules/sinkron-data/mata-kuliah-kurikulum";
import {
   getMataKuliahMenurutKodeRepository,
   getReferensiMataKuliahKurikulumRepository,
   tambahMataKuliahKurikulumRepository,
} from "../modules/sinkron-data/mata-kuliah-kurikulum.repository";
import { mataKuliahKurikulumState, type SyncJob } from "../modules/sinkron-data/sync-state";
import { prosesSemuaHalamanSevima } from "./halaman-sevima";
import { startSyncWorker, type SyncRun } from "./sync-runner";

const LABEL = "mata kuliah kurikulum";

export class MataKuliahKurikulumSyncRun implements SyncRun {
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
         await mataKuliahKurikulumState.writeJob(this.job);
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
      const referensi = await getReferensiMataKuliahKurikulumRepository(prisma);

      await prosesSemuaHalamanSevima<SevimaMataKuliahKurikulum>({
         prisma,
         state: mataKuliahKurikulumState,
         job,
         donePages,
         signal,
         logger,
         label: LABEL,
         endpoint: "kurikulum",
         persist,
         simpanHalaman: async (data) => {
            const kode = [...new Set(data.map((item) => item.kode_mata_kuliah.trim()))];
            const mataKuliah = await getMataKuliahMenurutKodeRepository(prisma, kode);
            const { baru, tidakDikenal } = petakanMataKuliahKurikulum(data, mataKuliah, referensi);
            this.catatTidakDikenal(tidakDikenal);

            return await tambahMataKuliahKurikulumRepository(prisma, baru, referensi.id_nilai_min, job.started_by);
         },
         jedaRequestMs,
      });
   };
}

const MAKS_KODE_DITAMPILKAN = 10;
const formatAngka = new Intl.NumberFormat("id-ID");

export const pesanSelesai = ({ saved_data, tidak_dikenal }: SyncJob) => {
   const ditambahkan =
      saved_data > 0 ? `${formatAngka.format(saved_data)} mata kuliah kurikulum baru ditambahkan` : "Tidak ada mata kuliah kurikulum baru";
   if (tidak_dikenal.length === 0) return ditambahkan;

   const kode = tidak_dikenal.slice(0, MAKS_KODE_DITAMPILKAN).join(", ");
   return `${ditambahkan}. ${tidak_dikenal.length} data belum ada di SIAKAD dan dilewati: ${kode}${tidak_dikenal.length > MAKS_KODE_DITAMPILKAN ? ", …" : ""}`;
};

export const startSinkronMataKuliahKurikulumWorker = (prisma: PrismaClient, logger: FastifyBaseLogger) =>
   startSyncWorker({
      state: mataKuliahKurikulumState,
      label: LABEL,
      logger,
      createRun: ({ signal, job, donePages }) => new MataKuliahKurikulumSyncRun(prisma, logger, signal, job, donePages),
      completedMessage: pesanSelesai,
      cachePatterns: ["GET:/perkuliahan/*"],
   });

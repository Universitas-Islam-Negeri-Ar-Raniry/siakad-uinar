import type { FastifyBaseLogger } from "fastify";
import type { PrismaClient } from "../../../generated/prisma/client";
import { buatKlienFeeder } from "../helpers/feeder";
import { universitasLuarState, type SyncJob } from "../modules/sinkron-data/sync-state";
import { petakanUniversitasLuar, type FeederPt } from "../modules/sinkron-data/universitas-luar";
import { simpanUniversitasLuarRepository } from "../modules/sinkron-data/universitas-luar.repository";
import { prosesSemuaHalaman } from "./halaman-feeder";
import { startSyncWorker, type SyncRun } from "./sync-runner";

const PER_HALAMAN = 500;

export class UniversitasLuarSyncRun implements SyncRun {
   private readonly feeder = buatKlienFeeder();

   constructor(
      private readonly prisma: PrismaClient,
      private readonly logger: FastifyBaseLogger,
      private readonly signal: AbortSignal,
      readonly job: SyncJob,
      private readonly donePages: Set<number>,
      private readonly retryDelayMs?: number,
   ) {}

   persist = async () => {
      try {
         await universitasLuarState.writeJob(this.job);
      } catch (error) {
         this.logger.error({ error: (error as Error).message }, "sinkron universitas luar: gagal menyimpan status ke Redis");
      }
   };

   private hitungHalaman = async () => {
      const { job, signal } = this;
      const jumlah = Number(await this.feeder.minta<string | number>("GetCountPerguruanTinggi", {}, signal));
      if (!Number.isInteger(jumlah) || jumlah <= 0) throw new Error("Feeder tidak memberikan jumlah perguruan tinggi");

      job.total_data = jumlah;
      job.total_page = Math.ceil(jumlah / PER_HALAMAN);
   };

   private simpanHalaman = async (page: number) => {
      const data = await this.feeder.minta<FeederPt[]>(
         "GetAllPT",
         { order: "id_perguruan_tinggi asc", limit: PER_HALAMAN, offset: (page - 1) * PER_HALAMAN },
         this.signal,
      );
      const baris = petakanUniversitasLuar(data);
      await simpanUniversitasLuarRepository(this.prisma, baris);

      return baris.length;
   };

   run = async () => {
      const { job, donePages, signal, logger, persist, simpanHalaman, retryDelayMs } = this;
      if (job.total_page === 0) await this.hitungHalaman();

      await prosesSemuaHalaman({
         state: universitasLuarState,
         job,
         donePages,
         signal,
         logger,
         label: "universitas luar",
         persist,
         simpanHalaman,
         retryDelayMs,
      });
   };
}

const formatAngka = new Intl.NumberFormat("id-ID");

export const pesanSelesai = ({ saved_data, total_data }: SyncJob) => {
   const dilewati = total_data - saved_data;
   const tersinkron = `${formatAngka.format(saved_data)} perguruan tinggi tersinkron`;

   return dilewati > 0 ? `${tersinkron}, ${formatAngka.format(dilewati)} dilewati karena tanpa nama` : tersinkron;
};

export const startSinkronUniversitasLuarWorker = (prisma: PrismaClient, logger: FastifyBaseLogger) =>
   startSyncWorker({
      state: universitasLuarState,
      label: "universitas luar",
      logger,
      createRun: ({ signal, job, donePages }) => new UniversitasLuarSyncRun(prisma, logger, signal, job, donePages),
      completedMessage: pesanSelesai,
      cachePatterns: [
         "GET:/referensi/pendidikan/perguruan-tinggi*",
         "GET:/pendaftar*",
         "GET:/portal/pendaftaran*",
         "GET:/dashboard*",
         "GET:/data-pelengkap/perguruan-tinggi-luar*",
         "GET:/data-pelengkap/rekomendasi-mata-kuliah/rekomendasi-mata-kuliah-pt*",
         "GET:/perkuliahan/administrasi/transfer-mahasiswa*",
      ],
   });

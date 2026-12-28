import type { FastifyBaseLogger } from "fastify";
import type { PrismaClient } from "../../../generated/prisma/client";
import { buatKlienFeeder } from "../helpers/feeder";
import { petakanProdiLuar, type FeederProdi } from "../modules/sinkron-data/prodi-luar";
import { simpanProdiLuarRepository } from "../modules/sinkron-data/prodi-luar.repository";
import { prodiLuarState, type SyncJob } from "../modules/sinkron-data/sync-state";
import { prosesSemuaHalaman } from "./halaman-feeder";
import { startSyncWorker, type SyncRun } from "./sync-runner";

const PER_HALAMAN = 1000;

export class ProdiLuarSyncRun implements SyncRun {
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
         await prodiLuarState.writeJob(this.job);
      } catch (error) {
         this.logger.error({ error: (error as Error).message }, "sinkron prodi luar: gagal menyimpan status ke Redis");
      }
   };

   private ambil = (offset: number, limit: number) =>
      this.feeder.minta<FeederProdi[]>("GetAllProdi", { order: "id_prodi asc", limit, offset }, this.signal);

   /** GetCountProdi hanya menghitung prodi sendiri, jadi jumlahnya dicari dengan membagi dua rentang (sekitar 22 permintaan). */
   private hitungHalaman = async () => {
      const { job } = this;
      const ada = async (offset: number) => (await this.ambil(offset, 1)).length > 0;
      let atas = PER_HALAMAN;
      while (await ada(atas)) atas *= 2;

      let bawah = 0;
      while (bawah < atas) {
         const tengah = Math.floor((bawah + atas) / 2);
         if (await ada(tengah)) bawah = tengah + 1;
         else atas = tengah;
      }
      if (bawah === 0) throw new Error("Feeder tidak memberikan data program studi");

      job.total_data = bawah;
      job.total_page = Math.ceil(bawah / PER_HALAMAN);
   };

   private simpanHalaman = async (page: number) => {
      const baris = petakanProdiLuar(await this.ambil((page - 1) * PER_HALAMAN, PER_HALAMAN));
      await simpanProdiLuarRepository(this.prisma, baris);

      return baris.length;
   };

   run = async () => {
      const { job, donePages, signal, logger, persist, simpanHalaman, retryDelayMs } = this;
      if (job.total_page === 0) await this.hitungHalaman();

      await prosesSemuaHalaman({
         state: prodiLuarState,
         job,
         donePages,
         signal,
         logger,
         label: "prodi luar",
         persist,
         simpanHalaman,
         retryDelayMs,
      });
   };
}

const formatAngka = new Intl.NumberFormat("id-ID");

export const pesanSelesai = ({ saved_data, total_data }: SyncJob) => {
   const dilewati = total_data - saved_data;
   const tersinkron = `${formatAngka.format(saved_data)} program studi tersinkron`;

   return dilewati > 0 ? `${tersinkron}, ${formatAngka.format(dilewati)} dilewati karena datanya tidak lengkap` : tersinkron;
};

export const startSinkronProdiLuarWorker = (prisma: PrismaClient, logger: FastifyBaseLogger) =>
   startSyncWorker({
      state: prodiLuarState,
      label: "prodi luar",
      logger,
      createRun: ({ signal, job, donePages }) => new ProdiLuarSyncRun(prisma, logger, signal, job, donePages),
      completedMessage: pesanSelesai,
      cachePatterns: [
         "GET:/referensi/pendidikan/prodi-perguruan-tinggi*",
         "GET:/pendaftar*",
         "GET:/portal*",
         "GET:/dashboard*",
         "GET:/perkuliahan/administrasi/transfer-mahasiswa*",
      ],
   });

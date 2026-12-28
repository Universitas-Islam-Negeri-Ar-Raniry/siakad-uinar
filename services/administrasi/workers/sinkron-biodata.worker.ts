import type { FastifyBaseLogger } from "fastify";
import type { PrismaClient } from "../../../generated/prisma/client";
import { buatKlienFeeder } from "../helpers/feeder";
import { redis } from "../helpers/redis/redis";
import { petakanBiodata, type FeederBiodata } from "../modules/sinkron-data/biodata";
import {
   getBatasHalamanRepository,
   getIdFeederRepository,
   getJumlahMahasiswaRepository,
   simpanBiodataRepository,
} from "../modules/sinkron-data/biodata.repository";
import { biodataState, type SyncJob } from "../modules/sinkron-data/sync-state";
import { prosesSemuaHalaman } from "./halaman-feeder";
import { startSyncWorker, type SyncRun } from "./sync-runner";

const PER_HALAMAN = 500;

/** Batas halaman disimpan sejak awal, supaya mahasiswa baru tidak menggeser halaman yang belum diproses. */
const BATAS_KEY = "administrasi:sinkron-data:biodata-mahasiswa:batas-halaman";

export class BiodataSyncRun implements SyncRun {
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
         await biodataState.writeJob(this.job);
      } catch (error) {
         this.logger.error({ error: (error as Error).message }, "sinkron biodata: gagal menyimpan status ke Redis");
      }
   };

   private siapkanBatas = async (): Promise<string[]> => {
      const { prisma, job } = this;

      if (job.total_page > 0) {
         const tersimpan = await redis.get(BATAS_KEY);
         if (!tersimpan) throw new Error("Catatan halaman hilang. Mulai lagi dengan Download.");
         return JSON.parse(tersimpan) as string[];
      }

      const [batas, jumlah] = await Promise.all([getBatasHalamanRepository(prisma, PER_HALAMAN), getJumlahMahasiswaRepository(prisma)]);
      await redis.set(BATAS_KEY, JSON.stringify(batas));
      job.total_page = batas.length;
      job.total_data = jumlah;

      return batas;
   };

   private simpanHalaman = async (batas: string[], page: number) => {
      const { prisma, signal, job } = this;
      const ids = await getIdFeederRepository(prisma, batas[page - 1], batas[page]);
      const filter = `id_mahasiswa in (${ids.map((id) => `'${id}'`).join(",")})`;
      const data =
         ids.length > 0 ? await this.feeder.minta<FeederBiodata[]>("GetBiodataMahasiswa", { filter, limit: ids.length }, signal) : [];

      return await simpanBiodataRepository(prisma, petakanBiodata(data), job.started_by);
   };

   run = async () => {
      const { job, donePages, signal, logger, persist, retryDelayMs } = this;
      const batas = await this.siapkanBatas();

      await prosesSemuaHalaman({
         state: biodataState,
         job,
         donePages,
         signal,
         logger,
         label: "biodata",
         persist,
         simpanHalaman: (page) => this.simpanHalaman(batas, page),
         retryDelayMs,
      });
   };
}

const pesanSelesai = ({ saved_data, total_data }: SyncJob) => {
   const tidakAda = total_data - saved_data;

   return `${saved_data} mahasiswa diperbarui${tidakAda > 0 ? `, ${tidakAda} tidak ditemukan di Feeder` : ""}`;
};

export const startSinkronBiodataWorker = (prisma: PrismaClient, logger: FastifyBaseLogger) =>
   startSyncWorker({
      state: biodataState,
      label: "biodata",
      logger,
      createRun: ({ signal, job, donePages }) => new BiodataSyncRun(prisma, logger, signal, job, donePages),
      completedMessage: pesanSelesai,
      cachePatterns: ["GET:/portal/mahasiswa*"],
   });

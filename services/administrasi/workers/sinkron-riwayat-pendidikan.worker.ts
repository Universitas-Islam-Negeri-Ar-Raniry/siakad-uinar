import type { FastifyBaseLogger } from "fastify";
import type { PrismaClient } from "../../../generated/prisma/client";
import { buatKlienFeeder } from "../helpers/feeder";
import { petakanBiodata, type FeederBiodata } from "../modules/sinkron-data/biodata";
import { petakanRiwayat, type FeederRiwayat, type Referensi } from "../modules/sinkron-data/riwayat-pendidikan";
import {
   getIdMahasiswaBaruRepository,
   getReferensiRepository,
   simpanRiwayatRepository,
} from "../modules/sinkron-data/riwayat-pendidikan.repository";
import { riwayatPendidikanState, type SyncJob } from "../modules/sinkron-data/sync-state";
import { prosesSemuaHalaman } from "./halaman-feeder";
import { startSyncWorker, type SyncRun } from "./sync-runner";

const PER_HALAMAN = 500;

export class RiwayatPendidikanSyncRun implements SyncRun {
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
         await riwayatPendidikanState.writeJob(this.job);
      } catch (error) {
         this.logger.error({ error: (error as Error).message }, "sinkron riwayat pendidikan: gagal menyimpan status ke Redis");
      }
   };

   private hitungHalaman = async () => {
      const { job, signal } = this;
      const jumlah = Number(await this.feeder.minta<string | number>("GetCountRiwayatPendidikanMahasiswa", {}, signal));
      if (!Number.isInteger(jumlah) || jumlah <= 0) throw new Error("Feeder tidak memberikan jumlah riwayat pendidikan");

      job.total_data = jumlah;
      job.total_page = Math.ceil(jumlah / PER_HALAMAN);
   };

   private ambilBiodataBaru = async (idFeeder: string[]) => {
      const ids = await getIdMahasiswaBaruRepository(this.prisma, idFeeder);
      if (ids.length === 0) return petakanBiodata([]);

      const filter = `id_mahasiswa in (${ids.map((id) => `'${id}'`).join(",")})`;

      return petakanBiodata(await this.feeder.minta<FeederBiodata[]>("GetBiodataMahasiswa", { filter, limit: ids.length }, this.signal));
   };

   private simpanHalaman = async (referensi: Referensi, page: number) => {
      const data = await this.feeder.minta<FeederRiwayat[]>(
         "GetListRiwayatPendidikanMahasiswa",
         { order: "id_registrasi_mahasiswa asc", limit: PER_HALAMAN, offset: (page - 1) * PER_HALAMAN },
         this.signal,
      );
      const baris = petakanRiwayat(data, referensi);
      const biodataBaru = await this.ambilBiodataBaru(baris.map((item) => item.id_feeder));

      return await simpanRiwayatRepository(this.prisma, baris, biodataBaru, this.job.started_by);
   };

   run = async () => {
      const { prisma, job, donePages, signal, logger, persist, retryDelayMs } = this;
      if (job.total_page === 0) await this.hitungHalaman();
      const referensi = await getReferensiRepository(prisma);

      await prosesSemuaHalaman({
         state: riwayatPendidikanState,
         job,
         donePages,
         signal,
         logger,
         label: "riwayat pendidikan",
         persist,
         simpanHalaman: (page) => this.simpanHalaman(referensi, page),
         retryDelayMs,
      });
   };
}

const formatAngka = new Intl.NumberFormat("id-ID");

export const pesanSelesai = ({ saved_data, total_data }: SyncJob) => {
   const dilewati = total_data - saved_data;
   const tersimpan = `${formatAngka.format(saved_data)} riwayat tersimpan`;

   return dilewati > 0
      ? `${tersimpan}, ${formatAngka.format(dilewati)} dilewati (prodi belum terhubung, periode tidak dikenal, atau NIM bermasalah)`
      : tersimpan;
};

export const startSinkronRiwayatPendidikanWorker = (prisma: PrismaClient, logger: FastifyBaseLogger) =>
   startSyncWorker({
      state: riwayatPendidikanState,
      label: "riwayat pendidikan",
      logger,
      createRun: ({ signal, job, donePages }) => new RiwayatPendidikanSyncRun(prisma, logger, signal, job, donePages),
      completedMessage: pesanSelesai,
      cachePatterns: ["GET:/portal/mahasiswa*", "GET:/beranda*"],
   });

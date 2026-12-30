import type { FastifyBaseLogger } from "fastify";
import type { PrismaClient } from "../../../generated/prisma/client";
import { petakanKelas, type ReferensiKelas, type SevimaKelas } from "../modules/sinkron-data/kelas-kuliah";
import {
   getKelasTersimpanRepository,
   getReferensiKelasRepository,
   tambahKelasRepository,
} from "../modules/sinkron-data/kelas-kuliah.repository";
import { kelasKuliahState, type SyncJob } from "../modules/sinkron-data/sync-state";
import { prosesSemuaHalamanSevima } from "./halaman-sevima";
import { startSyncWorker, type SyncRun } from "./sync-runner";

const LABEL = "kelas kuliah";

export class KelasKuliahSyncRun implements SyncRun {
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
         await kelasKuliahState.writeJob(this.job);
      } catch (error) {
         this.logger.error({ error: (error as Error).message }, `sinkron ${LABEL}: gagal menyimpan status ke Redis`);
      }
   };

   private catatDilewati = (alasan: string[]) => {
      const baru = alasan.filter((item) => !this.job.tidak_dikenal.includes(item));
      if (baru.length === 0) return;

      this.job.tidak_dikenal.push(...baru);
      this.logger.warn({ alasan: baru }, `sinkron ${LABEL}: ada kelas yang dilewati`);
   };

   private simpan = async (data: SevimaKelas[], referensi: ReferensiKelas) => {
      const { prisma, job } = this;
      const sudahAda = await getKelasTersimpanRepository(
         prisma,
         data.map((item) => String(item.id)),
      );
      const { baru, tidakDikenal } = petakanKelas(
         data.filter((item) => !sudahAda.has(String(item.id))),
         referensi,
      );
      const tersimpan = await tambahKelasRepository(prisma, baru, referensi.id_metode_pembelajaran, job.started_by);

      const bentrok = baru.filter(({ kelas }) => !tersimpan.has(kelas.id_sevima));
      this.catatDilewati([...tidakDikenal, ...bentrok.map(({ kelas }) => `kelas ${kelas.id_sevima} (nama ganda)`)]);

      return tersimpan.size;
   };

   run = async () => {
      const { prisma, logger, signal, job, donePages, persist, jedaRequestMs } = this;
      if (!job.id_periode) throw new Error("Periode belum dipilih");

      const referensi = await getReferensiKelasRepository(prisma);

      await prosesSemuaHalamanSevima<SevimaKelas>({
         prisma,
         state: kelasKuliahState,
         job,
         donePages,
         signal,
         logger,
         label: LABEL,
         endpoint: "kelas",
         query: { "f-id_periode": job.id_periode },
         persist,
         simpanHalaman: (data) => this.simpan(data, referensi),
         jedaRequestMs,
      });
   };
}

const MAKS_ALASAN_DITAMPILKAN = 5;
const formatAngka = new Intl.NumberFormat("id-ID");

export const pesanSelesai = ({ id_periode, saved_data, tidak_dikenal }: SyncJob) => {
   const hasil =
      saved_data > 0
         ? `${formatAngka.format(saved_data)} kelas periode ${id_periode} ditambahkan`
         : `Tidak ada kelas baru untuk periode ${id_periode}`;
   if (tidak_dikenal.length === 0) return hasil;

   const alasan = tidak_dikenal.slice(0, MAKS_ALASAN_DITAMPILKAN).join(", ");
   return `${hasil}. Ada kelas yang dilewati karena ${tidak_dikenal.length} data belum cocok: ${alasan}${tidak_dikenal.length > MAKS_ALASAN_DITAMPILKAN ? ", …" : ""}`;
};

export const startSinkronKelasKuliahWorker = (prisma: PrismaClient, logger: FastifyBaseLogger) =>
   startSyncWorker({
      state: kelasKuliahState,
      label: LABEL,
      logger,
      createRun: ({ signal, job, donePages }) => new KelasKuliahSyncRun(prisma, logger, signal, job, donePages),
      completedMessage: pesanSelesai,
      cachePatterns: ["GET:/perkuliahan/*", "GET:/portal/*", "GET:/beranda*"],
   });

import type { FastifyBaseLogger } from "fastify";
import type { PrismaClient } from "../../../generated/prisma/client";
import { ambilTahunKurikulum, petakanKurikulumMahasiswa, type SevimaMahasiswa } from "../modules/sinkron-data/kurikulum-mahasiswa";
import {
   getReferensiKurikulumMahasiswaRepository,
   getRiwayatKurikulumRepository,
   simpanKurikulumMahasiswaRepository,
} from "../modules/sinkron-data/kurikulum-mahasiswa.repository";
import { kurikulumMahasiswaState, type SyncJob } from "../modules/sinkron-data/sync-state";
import { prosesSemuaHalamanSevima } from "./halaman-sevima";
import { startSyncWorker, type SyncRun } from "./sync-runner";

const LABEL = "kurikulum mahasiswa";

export class KurikulumMahasiswaSyncRun implements SyncRun {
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
         await kurikulumMahasiswaState.writeJob(this.job);
      } catch (error) {
         this.logger.error({ error: (error as Error).message }, `sinkron ${LABEL}: gagal menyimpan status ke Redis`);
      }
   };

   private catatTidakDikenal = (kode: string[]) => {
      const baru = kode.filter((item) => !this.job.tidak_dikenal.includes(item));
      if (baru.length === 0) return;

      this.job.tidak_dikenal.push(...baru);
      this.logger.warn({ kode: baru }, `sinkron ${LABEL}: kurikulum belum ada, mahasiswanya dilewati`);
   };

   run = async () => {
      const { prisma, logger, signal, job, donePages, persist, jedaRequestMs } = this;
      const referensi = await getReferensiKurikulumMahasiswaRepository(prisma);

      await prosesSemuaHalamanSevima<SevimaMahasiswa>({
         prisma,
         state: kurikulumMahasiswaState,
         job,
         donePages,
         signal,
         logger,
         label: LABEL,
         endpoint: "mahasiswa",
         persist,
         simpanHalaman: async (data) => {
            const tahunMenurutNim = ambilTahunKurikulum(data);
            const riwayat = await getRiwayatKurikulumRepository(prisma, [...tahunMenurutNim.keys()]);
            const { perubahan, tidakDikenal } = petakanKurikulumMahasiswa(tahunMenurutNim, riwayat, referensi);
            this.catatTidakDikenal(tidakDikenal);

            return await simpanKurikulumMahasiswaRepository(prisma, perubahan, job.started_by);
         },
         jedaRequestMs,
      });
   };
}

const MAKS_KODE_DITAMPILKAN = 10;
const formatAngka = new Intl.NumberFormat("id-ID");

export const pesanSelesai = ({ saved_data, tidak_dikenal }: SyncJob) => {
   const hasil =
      saved_data > 0 ? `Kurikulum ${formatAngka.format(saved_data)} mahasiswa diperbarui` : "Kurikulum mahasiswa sudah sesuai Sevima";
   if (tidak_dikenal.length === 0) return hasil;

   const kode = tidak_dikenal.slice(0, MAKS_KODE_DITAMPILKAN).join(", ");
   return `${hasil}. ${tidak_dikenal.length} kurikulum belum ada di SIAKAD, mahasiswanya dilewati: ${kode}${tidak_dikenal.length > MAKS_KODE_DITAMPILKAN ? ", …" : ""}`;
};

export const startSinkronKurikulumMahasiswaWorker = (prisma: PrismaClient, logger: FastifyBaseLogger) =>
   startSyncWorker({
      state: kurikulumMahasiswaState,
      label: LABEL,
      logger,
      createRun: ({ signal, job, donePages }) => new KurikulumMahasiswaSyncRun(prisma, logger, signal, job, donePages),
      completedMessage: pesanSelesai,
      cachePatterns: ["GET:/portal/mahasiswa*", "GET:/perkuliahan/kurikulum/*", "GET:/beranda*"],
   });

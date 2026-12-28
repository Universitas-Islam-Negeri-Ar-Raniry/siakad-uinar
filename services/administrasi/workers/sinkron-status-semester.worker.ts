import type { FastifyBaseLogger } from "fastify";
import type { PrismaClient } from "../../../generated/prisma/client";
import {
   petakanStatusSemester,
   type BarisStatusSemester,
   type ReferensiStatusSemester,
   type SevimaPerwalian,
} from "../modules/sinkron-data/status-semester";
import {
   getHalamanRiwayatRepository,
   getJumlahRiwayatRepository,
   getReferensiStatusSemesterRepository,
   simpanStatusSemesterRepository,
} from "../modules/sinkron-data/status-semester.repository";
import { statusSemesterState, type SyncJob } from "../modules/sinkron-data/sync-state";
import { buatPengambilSevima, kerjakanHalaman, type HasilHalaman } from "./halaman-sevima";
import { startSyncWorker, SyncPausedError, type SyncRun } from "./sync-runner";

const LABEL = "status semester";
/** Satu mahasiswa satu request, jadi halaman dibuat kecil supaya progres sering tersimpan. */
const MAHASISWA_PER_HALAMAN = 25;
const REQUEST_PARALEL = 4;
/** Satu NIM bermasalah tidak boleh menahan sinkron terlalu lama. */
const MAKS_GAGAL_PER_MAHASISWA = 4;
/** Setelah sekian halaman gagal berturut-turut, Sevima dianggap mati dan sinkronisasi dijeda. */
const MAKS_HALAMAN_GAGAL_BERTURUT = 3;

type Pengambil = Awaited<ReturnType<typeof buatPengambilSevima>>;

export class StatusSemesterSyncRun implements SyncRun {
   private gagalBerturut = 0;

   constructor(
      private readonly prisma: PrismaClient,
      private readonly logger: FastifyBaseLogger,
      private readonly signal: AbortSignal,
      readonly job: SyncJob,
      private readonly donePages: Set<number>,
      private readonly jeda: { jedaRequestMs?: number; jedaGagalMs?: number } = {},
   ) {}

   persist = async () => {
      try {
         await statusSemesterState.writeJob(this.job);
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

   private kerjakan = async (page: number, ambil: Pengambil, referensi: ReferensiStatusSemester): Promise<HasilHalaman> => {
      const antrean = await getHalamanRiwayatRepository(this.prisma, page, MAHASISWA_PER_HALAMAN);
      const semuaBaris: BarisStatusSemester[] = [];
      let selesai = true;

      const pekerja = Array.from({ length: REQUEST_PARALEL }, async () => {
         for (let mahasiswa = antrean.shift(); mahasiswa; mahasiswa = antrean.shift()) {
            const hasil = await ambil<SevimaPerwalian>(`mahasiswa/${encodeURIComponent(mahasiswa.nim.trim())}/perwalian`);
            if (hasil === "tidak-ada") continue;
            if (!hasil) {
               selesai = false;
               continue;
            }

            const { baris, tidakDikenal } = petakanStatusSemester(
               mahasiswa.id,
               hasil.data.map((item) => item.attributes),
               referensi,
            );
            semuaBaris.push(...baris);
            this.catatTidakDikenal(tidakDikenal);
         }
      });
      await Promise.all(pekerja);

      // Yang berhasil diambil tetap disimpan walau ada mahasiswa lain di halaman ini yang gagal.
      const tersimpan = await simpanStatusSemesterRepository(this.prisma, semuaBaris, this.job.started_by);

      this.gagalBerturut = selesai || this.signal.aborted ? 0 : this.gagalBerturut + 1;
      if (this.gagalBerturut >= MAKS_HALAMAN_GAGAL_BERTURUT) {
         this.job.saved_data += tersimpan;
         throw new SyncPausedError("Beberapa halaman gagal berturut-turut. Sinkronisasi dijeda; lanjutkan setelah Sevima normal.");
      }

      return { tersimpan, selesai };
   };

   run = async () => {
      const { prisma, logger, signal, job, donePages, persist, jeda } = this;

      if (job.total_page === 0) {
         job.total_data = await getJumlahRiwayatRepository(prisma);
         job.total_page = Math.ceil(job.total_data / MAHASISWA_PER_HALAMAN);
      }

      const referensi = await getReferensiStatusSemesterRepository(prisma);
      const ambil = await buatPengambilSevima({
         prisma,
         job,
         signal,
         logger,
         label: LABEL,
         persist,
         maksGagal: MAKS_GAGAL_PER_MAHASISWA,
         ...jeda,
      });

      await kerjakanHalaman({ state: statusSemesterState, job, donePages, signal, persist }, 1, (page) =>
         this.kerjakan(page, ambil, referensi),
      );
   };
}

const MAKS_KODE_DITAMPILKAN = 10;
const formatAngka = new Intl.NumberFormat("id-ID");

export const pesanSelesai = ({ saved_data, tidak_dikenal }: SyncJob) => {
   const hasil =
      saved_data > 0 ? `${formatAngka.format(saved_data)} status semester ditambah atau diperbarui` : "Status semester sudah sesuai Sevima";
   if (tidak_dikenal.length === 0) return hasil;

   const kode = tidak_dikenal.slice(0, MAKS_KODE_DITAMPILKAN).join(", ");
   return `${hasil}. ${tidak_dikenal.length} kode tidak dikenal dilewati: ${kode}${tidak_dikenal.length > MAKS_KODE_DITAMPILKAN ? ", …" : ""}`;
};

export const startSinkronStatusSemesterWorker = (prisma: PrismaClient, logger: FastifyBaseLogger) =>
   startSyncWorker({
      state: statusSemesterState,
      label: LABEL,
      logger,
      createRun: ({ signal, job, donePages }) => new StatusSemesterSyncRun(prisma, logger, signal, job, donePages),
      completedMessage: pesanSelesai,
      cachePatterns: ["GET:/portal/mahasiswa*", "GET:/perkuliahan/administrasi/status-semester*", "GET:/beranda*"],
   });

import type { FastifyBaseLogger } from "fastify";
import type { PrismaClient } from "../../../generated/prisma/client";
import { petakanPembimbing, type SevimaPembimbing } from "../modules/sinkron-data/pembimbing-akademik";
import { simpanPembimbingAkademikRepository } from "../modules/sinkron-data/pembimbing-akademik.repository";
import { petakanStatusSemester, type ReferensiStatusSemester, type SevimaPerwalian } from "../modules/sinkron-data/status-semester";
import {
   getDaftarRiwayatRepository,
   getReferensiStatusSemesterRepository,
   simpanStatusSemesterRepository,
} from "../modules/sinkron-data/status-semester.repository";
import { statusSemesterState, type SyncJob } from "../modules/sinkron-data/sync-state";
import {
   ambilPerwalian,
   buatPengambilSevima,
   kerjakanHalaman,
   kerjakanPerKelompokNim,
   type HasilHalaman,
   type PengambilSevima,
} from "./halaman-sevima";
import { startSyncWorker, SyncPausedError, type SyncRun } from "./sync-runner";

const LABEL = "status semester";
/** Satu kelompok bermasalah tidak boleh menahan sinkron terlalu lama. */
const MAKS_GAGAL_PER_REQUEST = 4;
/** Setelah sekian request gagal berturut-turut, Sevima dianggap mati dan sinkronisasi dijeda. */
const MAKS_GAGAL_BERTURUT = 3;

/** Satu baris `perwalian` memuat status semester sekaligus pembimbing akademiknya. */
type Perwalian = SevimaPerwalian & SevimaPembimbing;
type Riwayat = Awaited<ReturnType<typeof getDaftarRiwayatRepository>>;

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

   private catatHasil = (berhasil: boolean) => {
      this.gagalBerturut = berhasil || this.signal.aborted ? 0 : this.gagalBerturut + 1;
   };

   private simpanKelompok = async (
      daftarNim: string[],
      data: Perwalian[],
      id_periode: number,
      idPerNim: Map<string, string>,
      referensi: ReferensiStatusSemester,
   ) => {
      const perMahasiswa = daftarNim.map((nim) =>
         petakanStatusSemester(
            idPerNim.get(nim) as string,
            data.filter((item) => item.nim === nim),
            referensi,
         ),
      );
      this.catatTidakDikenal([...new Set(perMahasiswa.flatMap((item) => item.tidakDikenal))]);

      // Dicatat tiap kelompok supaya progres terlihat di tengah periode.
      const status = await simpanStatusSemesterRepository(
         this.prisma,
         perMahasiswa.flatMap((item) => item.baris),
         this.job.started_by,
      );
      const pembimbing = await simpanPembimbingAkademikRepository(
         this.prisma,
         id_periode,
         petakanPembimbing(data, idPerNim),
         this.job.started_by,
      );
      this.job.saved_data += status + pembimbing;
      await this.persist();
   };

   private kerjakan = async (
      id_periode: number,
      riwayat: Riwayat,
      ambil: PengambilSevima,
      referensi: ReferensiStatusSemester,
   ): Promise<HasilHalaman> => {
      const halamanPertama = await ambil<SevimaPerwalian>("perwalian", { "f-id_periode": id_periode });
      const jumlahBaris = halamanPertama && halamanPertama !== "tidak-ada" ? halamanPertama.meta.total : null;
      this.catatHasil(jumlahBaris !== null);

      let selesai = jumlahBaris !== null;
      if (jumlahBaris) {
         const idPerNim = new Map(riwayat.filter((item) => item.id_periode_masuk <= id_periode).map((item) => [item.nim, item.id]));
         let diterima = 0;

         selesai = await kerjakanPerKelompokNim([...idPerNim.keys()], this.signal, async (daftarNim) => {
            // Semua baris periode ini sudah didapat, jadi sisa mahasiswa pasti tidak punya data.
            if (diterima >= jumlahBaris) return true;
            if (this.gagalBerturut >= MAKS_GAGAL_BERTURUT) return false;

            const data = await ambilPerwalian<Perwalian>(ambil, id_periode, daftarNim);
            this.catatHasil(data !== null);
            if (!data) return false;

            // Dihitung sebelum disimpan supaya kelompok lain tidak sempat meminta data yang pasti kosong.
            diterima += data.length;
            await this.simpanKelompok(daftarNim, data, id_periode, idPerNim, referensi);
            return true;
         });
      }

      if (this.gagalBerturut >= MAKS_GAGAL_BERTURUT) {
         throw new SyncPausedError("Beberapa request gagal berturut-turut. Sinkronisasi dijeda; lanjutkan setelah Sevima normal.");
      }

      return { tersimpan: 0, selesai };
   };

   run = async () => {
      const { prisma, logger, signal, job, donePages, persist, jeda } = this;
      const [referensi, riwayat] = await Promise.all([getReferensiStatusSemesterRepository(prisma), getDaftarRiwayatRepository(prisma)]);
      const periode = [...referensi.periode].sort((a, b) => b - a);

      const ambil = await buatPengambilSevima({
         prisma,
         job,
         signal,
         logger,
         label: LABEL,
         persist,
         maksGagal: MAKS_GAGAL_PER_REQUEST,
         ...jeda,
      });
      job.total_page = periode.length;
      job.total_data = 0;

      await kerjakanHalaman(
         { state: statusSemesterState, job, donePages, signal, persist },
         1,
         (id_periode) => this.kerjakan(id_periode, riwayat, ambil, referensi),
         periode,
      );
   };
}

const MAKS_KODE_DITAMPILKAN = 10;
const formatAngka = new Intl.NumberFormat("id-ID");

export const pesanSelesai = ({ saved_data, tidak_dikenal }: SyncJob) => {
   const hasil =
      saved_data > 0
         ? `${formatAngka.format(saved_data)} status semester dan pembimbing akademik ditambah atau diperbarui`
         : "Status semester dan pembimbing akademik sudah sesuai Sevima";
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
      cachePatterns: [
         "GET:/portal/mahasiswa*",
         "GET:/perkuliahan/administrasi/status-semester*",
         "GET:/perkuliahan/administrasi/pembimbing-akademik*",
         "GET:/beranda*",
      ],
   });

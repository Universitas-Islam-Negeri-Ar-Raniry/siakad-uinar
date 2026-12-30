import type { FastifyBaseLogger } from "fastify";
import type { PrismaClient } from "../../../generated/prisma/client";
import { petakanKelas, type ReferensiKelas, type SevimaKelas } from "../modules/sinkron-data/kelas-kuliah";
import {
   getDaftarPeriodeRepository,
   getKelasTersimpanRepository,
   getReferensiKelasRepository,
   tambahKelasRepository,
} from "../modules/sinkron-data/kelas-kuliah.repository";
import { kelasKuliahState, type SyncJob } from "../modules/sinkron-data/sync-state";
import { buatPengambilSevima, kerjakanHalaman, unduhPeriode } from "./halaman-sevima";
import { startSyncWorker, type SyncRun } from "./sync-runner";

const LABEL = "kelas kuliah";

export class KelasKuliahSyncRun implements SyncRun {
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
      const { prisma, logger, signal, job, donePages, persist, jeda } = this;
      const [referensi, periode] = await Promise.all([getReferensiKelasRepository(prisma), getDaftarPeriodeRepository(prisma)]);
      const ambil = await buatPengambilSevima({ prisma, job, signal, logger, label: LABEL, persist, ...jeda });
      job.total_page = periode.length;

      // Diambil per periode karena daftar kelas gabungan semua periode bisa berulang antarhalaman.
      await kerjakanHalaman(
         { state: kelasKuliahState, job, donePages, signal, persist },
         1,
         async (id_periode) => {
            const selesai = await unduhPeriode<SevimaKelas>(ambil, signal, "kelas", id_periode, async (data) => {
               const tersimpan = await this.simpan(data, referensi);
               job.saved_data += tersimpan;
               await persist();
            });
            // Jumlahnya sudah dicatat tiap halaman supaya progres terlihat di tengah periode.
            return { tersimpan: 0, selesai };
         },
         periode,
      );
   };
}

const MAKS_ALASAN_DITAMPILKAN = 5;
const formatAngka = new Intl.NumberFormat("id-ID");

export const pesanSelesai = ({ saved_data, tidak_dikenal }: SyncJob) => {
   const hasil = saved_data > 0 ? `${formatAngka.format(saved_data)} kelas baru ditambahkan` : "Tidak ada kelas baru";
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

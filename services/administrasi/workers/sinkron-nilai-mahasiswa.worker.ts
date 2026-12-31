import type { FastifyBaseLogger } from "fastify";
import type { PrismaClient } from "../../../generated/prisma/client";
import { bandingkanNilai, kelompokkanNilai, type PerubahanNilai, type SevimaPerwalianKhs } from "../modules/sinkron-data/nilai-mahasiswa";
import {
   getNilaiTersimpanRepository,
   getNimBerkrsRepository,
   getPeriodeBerkrsRepository,
   simpanNilaiRepository,
} from "../modules/sinkron-data/nilai-mahasiswa.repository";
import { nilaiMahasiswaState, type SyncJob } from "../modules/sinkron-data/sync-state";
import {
   ambilPerwalian,
   buatPengambilSevima,
   kerjakanHalaman,
   kerjakanPerKelompokNim,
   type HasilHalaman,
   type PengambilSevima,
} from "./halaman-sevima";
import { startSyncWorker, type SyncRun } from "./sync-runner";

const LABEL = "nilai mahasiswa";
const SIMPAN_PARALEL = 4;
/** Progres dicatat tiap sekian perintah simpan. */
const PERINTAH_PER_PROGRES = 50;

export class NilaiMahasiswaSyncRun implements SyncRun {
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
         await nilaiMahasiswaState.writeJob(this.job);
      } catch (error) {
         this.logger.error({ error: (error as Error).message }, `sinkron ${LABEL}: gagal menyimpan status ke Redis`);
      }
   };

   private catatDilewati = (alasan: string[]) => {
      const baru = alasan.filter((item) => !this.job.tidak_dikenal.includes(item));
      if (baru.length === 0) return;

      this.job.tidak_dikenal.push(...baru);
      this.logger.warn({ jumlah: baru.length }, `sinkron ${LABEL}: ada data yang dilewati`);
   };

   /** Perubahan nilai sekelompok NIM, atau `null` bila gagal diambil. */
   private ambilPerubahan = async (daftarNim: string[], id_periode: number, ambil: PengambilSevima) => {
      const data = await ambilPerwalian<SevimaPerwalianKhs>(ambil, id_periode, daftarNim);
      if (!data) return null;

      const { perubahan, tidakDikenal } = bandingkanNilai(data, await getNilaiTersimpanRepository(this.prisma, id_periode, daftarNim));
      this.catatDilewati(tidakDikenal);
      return perubahan;
   };

   /** Mengembalikan `false` bila dihentikan sebelum semuanya tersimpan. */
   private simpan = async (perubahan: PerubahanNilai[]) => {
      const { prisma, job, signal } = this;
      const antrean = kelompokkanNilai(perubahan);
      let perintah = 0;

      await Promise.all(
         Array.from({ length: SIMPAN_PARALEL }, async () => {
            for (let item = antrean.pop(); item; item = signal.aborted ? undefined : antrean.pop()) {
               const tersimpan = await simpanNilaiRepository(prisma, item, job.started_by);
               job.saved_data += tersimpan;
               if (++perintah % PERINTAH_PER_PROGRES === 0) await this.persist();
            }
         }),
      );
      await this.persist();
      return antrean.length === 0;
   };

   /**
    * Nilai satu periode dikumpulkan dulu, karena nilai yang sama antarmahasiswa cukup ditulis sekali.
    * Bila dihentikan sebelum disimpan, periode ini diulang saat dilanjutkan.
    */
   private kerjakan = async (id_periode: number, ambil: PengambilSevima): Promise<HasilHalaman> => {
      const { prisma, signal } = this;
      const semua: PerubahanNilai[] = [];
      const nim = (await getNimBerkrsRepository(prisma, id_periode)).sort();
      const terunduh = await kerjakanPerKelompokNim(nim, signal, async (daftarNim) => {
         const perubahan = await this.ambilPerubahan(daftarNim, id_periode, ambil);
         for (const item of perubahan ?? []) semua.push(item);
         return perubahan !== null;
      });
      if (signal.aborted) return { tersimpan: 0, selesai: false };

      // Yang berhasil diambil tetap disimpan walau ada kelompok lain yang gagal.
      const tersimpan = await this.simpan(semua);
      return { tersimpan: 0, selesai: terunduh && tersimpan };
   };

   run = async () => {
      const { prisma, logger, signal, job, donePages, persist, jeda } = this;
      const periode = await getPeriodeBerkrsRepository(prisma);
      if (periode.length === 0) throw new Error("Belum ada KRS di SIAKAD. Unduh KRS Mahasiswa lebih dulu");

      const ambil = await buatPengambilSevima({ prisma, job, signal, logger, label: LABEL, persist, ...jeda });
      job.total_page = periode.length;

      await kerjakanHalaman(
         { state: nilaiMahasiswaState, job, donePages, signal, persist },
         1,
         (id_periode) => this.kerjakan(id_periode, ambil),
         periode,
      );
   };
}

const MAKS_ALASAN_DITAMPILKAN = 5;
const formatAngka = new Intl.NumberFormat("id-ID");

export const pesanSelesai = ({ saved_data, tidak_dikenal }: SyncJob) => {
   const hasil = saved_data > 0 ? `${formatAngka.format(saved_data)} nilai diisi atau diperbarui` : "Nilai sudah sesuai Sevima";
   if (tidak_dikenal.length === 0) return hasil;

   const alasan = tidak_dikenal.slice(0, MAKS_ALASAN_DITAMPILKAN).join(", ");
   return `${hasil}. ${formatAngka.format(tidak_dikenal.length)} data belum ada dan dilewati: ${alasan}${tidak_dikenal.length > MAKS_ALASAN_DITAMPILKAN ? ", …" : ""}`;
};

export const startSinkronNilaiMahasiswaWorker = (prisma: PrismaClient, logger: FastifyBaseLogger) =>
   startSyncWorker({
      state: nilaiMahasiswaState,
      label: LABEL,
      logger,
      createRun: ({ signal, job, donePages }) => new NilaiMahasiswaSyncRun(prisma, logger, signal, job, donePages),
      completedMessage: pesanSelesai,
      cachePatterns: ["GET:/portal/*", "GET:/perkuliahan/*", "GET:/akademik/*", "GET:/hasil-studi/*", "GET:/beranda*"],
   });

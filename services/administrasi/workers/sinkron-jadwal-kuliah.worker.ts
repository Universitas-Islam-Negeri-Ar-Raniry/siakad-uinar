import type { FastifyBaseLogger } from "fastify";
import type { PrismaClient } from "../../../generated/prisma/client";
import {
   bandingkanJadwal,
   petakanRuang,
   type ReferensiJadwal,
   type SevimaJadwal,
   type SevimaRuang,
} from "../modules/sinkron-data/jadwal-kuliah";
import {
   getKelasBerjadwalRepository,
   getKodeRuangRepository,
   getPeriodeBertanggalRepository,
   getReferensiJadwalRepository,
   simpanJadwalRepository,
   tambahRuangRepository,
} from "../modules/sinkron-data/jadwal-kuliah.repository";
import { jadwalKuliahState, type SyncJob } from "../modules/sinkron-data/sync-state";
import { buatPengambilSevima, kerjakanHalaman, unduhPeriode, type HasilHalaman, type PengambilSevima } from "./halaman-sevima";
import { startSyncWorker, type SyncRun } from "./sync-runner";

const LABEL = "jadwal kuliah";
/** Satu kelas berisi belasan pertemuan, jadi disimpan per sekian kelas. */
const KELAS_PER_SIMPAN = 100;

export class JadwalKuliahSyncRun implements SyncRun {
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
         await jadwalKuliahState.writeJob(this.job);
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

   /** Ruang diperbarui lebih dulu karena jadwal merujuk ke sana. Mengembalikan `false` bila dibatalkan. */
   private sinkronRuang = async (ambil: PengambilSevima) => {
      const { prisma, job, signal } = this;
      const semua: SevimaRuang[] = [];
      for (let page = 1, jumlahHalaman = 1; page <= jumlahHalaman; page++) {
         const hasil = await ambil<SevimaRuang>("ruang", { page });
         if (signal.aborted) return false;
         if (!hasil || hasil === "tidak-ada") throw new Error("Gagal mengambil daftar ruang dari Sevima");

         jumlahHalaman = hasil.meta.last_page;
         semua.push(...hasil.data.map((item) => item.attributes));
      }

      const ditambah = await tambahRuangRepository(prisma, petakanRuang(semua, await getKodeRuangRepository(prisma)), job.started_by);
      job.saved_data += ditambah;
      await this.persist();
      return true;
   };

   private kerjakan = async (id_periode: number, ambil: PengambilSevima, referensi: ReferensiJadwal): Promise<HasilHalaman> => {
      const { prisma, job, signal } = this;
      const semua: SevimaJadwal[] = [];
      const terunduh = await unduhPeriode<SevimaJadwal>(ambil, signal, "jadwal", id_periode, (data) => {
         semua.push(...data);
      });
      // Jadwal satu kelas bisa tersebar di beberapa halaman, jadi unduhan yang tidak lengkap tidak dipakai.
      if (!terunduh) return { tersimpan: 0, selesai: false };

      const { jadwal, tidakDikenal } = bandingkanJadwal(semua, await getKelasBerjadwalRepository(prisma, id_periode), referensi);
      this.catatDilewati(tidakDikenal);

      for (let awal = 0; awal < jadwal.length && !signal.aborted; awal += KELAS_PER_SIMPAN) {
         const potongan = jadwal.slice(awal, awal + KELAS_PER_SIMPAN);
         await simpanJadwalRepository(prisma, id_periode, potongan, job.started_by);
         job.saved_data += potongan.length;
         await this.persist();
      }

      return { tersimpan: 0, selesai: !signal.aborted };
   };

   run = async () => {
      const { prisma, logger, signal, job, donePages, persist, jeda } = this;
      const periode = await getPeriodeBertanggalRepository(prisma);
      if (periode.length === 0) throw new Error("Belum ada kelas yang punya tanggal mulai. Unduh Kelas Kuliah lebih dulu");

      const ambil = await buatPengambilSevima({ prisma, job, signal, logger, label: LABEL, persist, ...jeda });
      job.total_page = periode.length;
      if (!(await this.sinkronRuang(ambil))) return;

      const referensi = await getReferensiJadwalRepository(prisma);
      await kerjakanHalaman(
         { state: jadwalKuliahState, job, donePages, signal, persist },
         1,
         (id_periode) => this.kerjakan(id_periode, ambil, referensi),
         periode,
      );
   };
}

const MAKS_ALASAN_DITAMPILKAN = 5;
const formatAngka = new Intl.NumberFormat("id-ID");

export const pesanSelesai = ({ saved_data, tidak_dikenal }: SyncJob) => {
   const hasil =
      saved_data > 0 ? `${formatAngka.format(saved_data)} jadwal kelas dan ruang ditambah atau diperbarui` : "Jadwal sudah sesuai Sevima";
   if (tidak_dikenal.length === 0) return hasil;

   const alasan = tidak_dikenal.slice(0, MAKS_ALASAN_DITAMPILKAN).join(", ");
   return `${hasil}. ${formatAngka.format(tidak_dikenal.length)} data belum cocok: ${alasan}${tidak_dikenal.length > MAKS_ALASAN_DITAMPILKAN ? ", …" : ""}`;
};

export const startSinkronJadwalKuliahWorker = (prisma: PrismaClient, logger: FastifyBaseLogger) =>
   startSyncWorker({
      state: jadwalKuliahState,
      label: LABEL,
      logger,
      createRun: ({ signal, job, donePages }) => new JadwalKuliahSyncRun(prisma, logger, signal, job, donePages),
      completedMessage: pesanSelesai,
      cachePatterns: ["GET:/perkuliahan/*", "GET:/portal/*", "GET:/data-pelengkap/*", "GET:/jadwal/*", "GET:/akademik/*", "GET:/beranda*"],
   });

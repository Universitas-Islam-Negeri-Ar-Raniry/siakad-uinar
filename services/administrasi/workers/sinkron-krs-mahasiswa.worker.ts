import type { FastifyBaseLogger } from "fastify";
import type { PrismaClient } from "../../../generated/prisma/client";
import {
   kumpulkanPeserta,
   petakanKrs,
   type PesertaKelas,
   type SevimaKelasPeserta,
   type SevimaPerwalianKrs,
} from "../modules/sinkron-data/krs-mahasiswa";
import {
   getKelasPeriodeRepository,
   getRiwayatMenurutNimRepository,
   samakanTerisiRepository,
   simpanKrsRepository,
} from "../modules/sinkron-data/krs-mahasiswa.repository";
import type { ReferensiStatusSemester } from "../modules/sinkron-data/status-semester";
import { getReferensiStatusSemesterRepository } from "../modules/sinkron-data/status-semester.repository";
import { krsMahasiswaState, type SyncJob } from "../modules/sinkron-data/sync-state";
import { buatPengambilSevima, kerjakanHalaman, type HasilHalaman } from "./halaman-sevima";
import { startSyncWorker, type SyncRun } from "./sync-runner";

const LABEL = "KRS mahasiswa";
/** Sama dengan isi satu halaman Sevima, jadi satu kelompok NIM cukup satu request. */
const MAHASISWA_PER_HALAMAN = 100;
const REQUEST_PARALEL = 4;

type Pengambil = Awaited<ReturnType<typeof buatPengambilSevima>>;

export class KrsMahasiswaSyncRun implements SyncRun {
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
         await krsMahasiswaState.writeJob(this.job);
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

   private ambilPeserta = async (ambil: Pengambil, id_periode: string) => {
      const kelas = await getKelasPeriodeRepository(this.prisma, Number(id_periode));
      const peserta: PesertaKelas = new Map();

      const ambilHalaman = async (page: number) => {
         const hasil = await ambil<SevimaKelasPeserta>("kelas", { "f-id_periode": id_periode, page });
         if (this.signal.aborted) return 0;
         if (!hasil || hasil === "tidak-ada") throw new Error("Gagal mengunduh peserta kelas dari Sevima");

         this.catatDilewati(
            kumpulkanPeserta(
               hasil.data.map((item) => ({ ...item.attributes, id: item.id })),
               kelas,
               peserta,
            ),
         );
         return hasil.meta.last_page;
      };

      const jumlahHalaman = await ambilHalaman(1);
      const antrean = Array.from({ length: Math.max(jumlahHalaman - 1, 0) }, (_, index) => index + 2);
      await Promise.all(
         Array.from({ length: REQUEST_PARALEL }, async () => {
            for (let page = antrean.shift(); page && !this.signal.aborted; page = antrean.shift()) await ambilHalaman(page);
         }),
      );

      return peserta;
   };

   private kerjakan = async (
      daftarNim: string[],
      id_periode: string,
      ambil: Pengambil,
      peserta: PesertaKelas,
      referensi: ReferensiStatusSemester,
   ): Promise<HasilHalaman> => {
      // Halaman `perwalian` tidak ditelusuri berurutan: urutannya berubah-ubah sehingga ada mahasiswa yang terlewat.
      const hasil = await ambil<SevimaPerwalianKrs>("perwalian", { "f-id_periode": id_periode, "f-nim-in": daftarNim.join(",") });
      if (!hasil || hasil === "tidak-ada") return { tersimpan: 0, selesai: false };

      const riwayat = await getRiwayatMenurutNimRepository(this.prisma, daftarNim);
      const { tidakDikenal, ...data } = petakanKrs(
         daftarNim,
         hasil.data.map((item) => item.attributes),
         peserta,
         riwayat,
         referensi,
      );
      this.catatDilewati(tidakDikenal);

      return { tersimpan: await simpanKrsRepository(this.prisma, Number(id_periode), data, this.job.started_by), selesai: true };
   };

   run = async () => {
      const { prisma, logger, signal, job, donePages, persist, jeda } = this;
      const { id_periode } = job;
      if (!id_periode) throw new Error("Periode belum dipilih");

      const referensi = await getReferensiStatusSemesterRepository(prisma);
      const ambil = await buatPengambilSevima({ prisma, job, signal, logger, label: LABEL, persist, ...jeda });
      const peserta = await this.ambilPeserta(ambil, id_periode);
      if (signal.aborted) return;

      const daftarNim = [...peserta.keys()].sort();
      if (donePages.size > 0 && job.total_data !== daftarNim.length) {
         // Peserta berubah sejak dijeda, jadi isi tiap halaman bergeser dan harus dikerjakan ulang.
         donePages.clear();
         job.done_page = 0;
         await krsMahasiswaState.clearDonePages();
      }
      job.total_data = daftarNim.length;
      job.total_page = Math.ceil(daftarNim.length / MAHASISWA_PER_HALAMAN);

      await kerjakanHalaman({ state: krsMahasiswaState, job, donePages, signal, persist }, REQUEST_PARALEL, (page) =>
         this.kerjakan(
            daftarNim.slice((page - 1) * MAHASISWA_PER_HALAMAN, page * MAHASISWA_PER_HALAMAN),
            id_periode,
            ambil,
            peserta,
            referensi,
         ),
      );

      await samakanTerisiRepository(prisma, Number(id_periode), new Set([...peserta.values()].flatMap((item) => [...item])));
   };
}

const MAKS_ALASAN_DITAMPILKAN = 5;
const formatAngka = new Intl.NumberFormat("id-ID");

export const pesanSelesai = ({ id_periode, saved_data, tidak_dikenal }: SyncJob) => {
   const hasil =
      saved_data > 0
         ? `${formatAngka.format(saved_data)} mata kuliah KRS periode ${id_periode} ditambah atau disetujui`
         : `KRS periode ${id_periode} sudah sesuai Sevima`;
   if (tidak_dikenal.length === 0) return hasil;

   const alasan = tidak_dikenal.slice(0, MAKS_ALASAN_DITAMPILKAN).join(", ");
   return `${hasil}. ${formatAngka.format(tidak_dikenal.length)} data belum ada dan dilewati: ${alasan}${tidak_dikenal.length > MAKS_ALASAN_DITAMPILKAN ? ", …" : ""}`;
};

export const startSinkronKrsMahasiswaWorker = (prisma: PrismaClient, logger: FastifyBaseLogger) =>
   startSyncWorker({
      state: krsMahasiswaState,
      label: LABEL,
      logger,
      createRun: ({ signal, job, donePages }) => new KrsMahasiswaSyncRun(prisma, logger, signal, job, donePages),
      completedMessage: pesanSelesai,
      cachePatterns: ["GET:/portal/*", "GET:/perkuliahan/*", "GET:/akademik/*", "GET:/jadwal/*", "GET:/beranda*"],
   });

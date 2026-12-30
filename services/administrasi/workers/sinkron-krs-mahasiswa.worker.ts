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
   getPeriodeBerkelasRepository,
   getRiwayatMenurutNimRepository,
   samakanTerisiRepository,
   simpanKrsRepository,
} from "../modules/sinkron-data/krs-mahasiswa.repository";
import type { ReferensiStatusSemester } from "../modules/sinkron-data/status-semester";
import { getReferensiStatusSemesterRepository } from "../modules/sinkron-data/status-semester.repository";
import { krsMahasiswaState, type SyncJob } from "../modules/sinkron-data/sync-state";
import { buatPengambilSevima, kerjakanHalaman, unduhPeriode, type HasilHalaman, type PengambilSevima } from "./halaman-sevima";
import { startSyncWorker, type SyncRun } from "./sync-runner";

const LABEL = "KRS mahasiswa";
/** Sama dengan isi satu halaman Sevima, jadi satu kelompok NIM cukup satu request. */
const MAHASISWA_PER_REQUEST = 100;
const REQUEST_PARALEL = 4;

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

   /** Mengembalikan `false` bila perwalian kelompok NIM ini gagal diambil. */
   private simpanKelompok = async (
      daftarNim: string[],
      id_periode: number,
      ambil: PengambilSevima,
      peserta: PesertaKelas,
      referensi: ReferensiStatusSemester,
   ) => {
      // Halaman `perwalian` tidak ditelusuri berurutan: urutannya berubah-ubah sehingga ada mahasiswa yang terlewat.
      const hasil = await ambil<SevimaPerwalianKrs>("perwalian", { "f-id_periode": id_periode, "f-nim-in": daftarNim.join(",") });
      if (!hasil || hasil === "tidak-ada") return false;

      const riwayat = await getRiwayatMenurutNimRepository(this.prisma, daftarNim);
      const { tidakDikenal, ...data } = petakanKrs(
         daftarNim,
         hasil.data.map((item) => item.attributes),
         peserta,
         riwayat,
         referensi,
      );
      this.catatDilewati(tidakDikenal);

      // Dicatat tiap kelompok supaya progres terlihat di tengah periode.
      const tersimpan = await simpanKrsRepository(this.prisma, id_periode, data, this.job.started_by);
      this.job.saved_data += tersimpan;
      await this.persist();
      return true;
   };

   private kerjakanPeriode = async (
      id_periode: number,
      ambil: PengambilSevima,
      referensi: ReferensiStatusSemester,
   ): Promise<HasilHalaman> => {
      const { prisma, signal } = this;
      const kelas = await getKelasPeriodeRepository(prisma, id_periode);
      const peserta: PesertaKelas = new Map();
      const terunduh = await unduhPeriode<SevimaKelasPeserta>(ambil, signal, "kelas", id_periode, (data) =>
         this.catatDilewati(kumpulkanPeserta(data, kelas, peserta)),
      );
      if (!terunduh) return { tersimpan: 0, selesai: false };

      const daftarNim = [...peserta.keys()].sort();
      let selesai = true;
      await Promise.all(
         Array.from({ length: REQUEST_PARALEL }, async () => {
            while (daftarNim.length > 0 && !signal.aborted) {
               const kelompok = daftarNim.splice(0, MAHASISWA_PER_REQUEST);
               if (!(await this.simpanKelompok(kelompok, id_periode, ambil, peserta, referensi))) selesai = false;
            }
         }),
      );

      await samakanTerisiRepository(prisma, id_periode, new Set([...peserta.values()].flatMap((item) => [...item])));
      return { tersimpan: 0, selesai: selesai && !signal.aborted };
   };

   run = async () => {
      const { prisma, logger, signal, job, donePages, persist, jeda } = this;
      const [referensi, periode] = await Promise.all([getReferensiStatusSemesterRepository(prisma), getPeriodeBerkelasRepository(prisma)]);
      if (periode.length === 0) throw new Error("Belum ada kelas dari Sevima. Unduh Kelas Kuliah lebih dulu");

      const ambil = await buatPengambilSevima({ prisma, job, signal, logger, label: LABEL, persist, ...jeda });
      job.total_page = periode.length;

      await kerjakanHalaman(
         { state: krsMahasiswaState, job, donePages, signal, persist },
         1,
         (id_periode) => this.kerjakanPeriode(id_periode, ambil, referensi),
         periode,
      );
   };
}

const MAKS_ALASAN_DITAMPILKAN = 5;
const formatAngka = new Intl.NumberFormat("id-ID");

export const pesanSelesai = ({ saved_data, tidak_dikenal }: SyncJob) => {
   const hasil = saved_data > 0 ? `${formatAngka.format(saved_data)} mata kuliah KRS ditambah atau disetujui` : "KRS sudah sesuai Sevima";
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

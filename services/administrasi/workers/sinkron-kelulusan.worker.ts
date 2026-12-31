import type { FastifyBaseLogger } from "fastify";
import type { PrismaClient } from "../../../generated/prisma/client";
import { kunciNama, petakanLulusan, susunPeriodeYudisium, type Lulusan, type SevimaKelulusan } from "../modules/sinkron-data/kelulusan";
import {
   getDaftarPeriodeRepository,
   getMahasiswaLulusRepository,
   getPredikatRepository,
   siapkanPeriodeWisudaRepository,
   siapkanPeriodeYudisiumRepository,
   simpanLulusanRepository,
   type BarisLulusan,
} from "../modules/sinkron-data/kelulusan.repository";
import { kelulusanState, type SyncJob } from "../modules/sinkron-data/sync-state";
import { buatPengambilSevima, kerjakanHalaman, unduhPeriode, type HasilHalaman, type PengambilSevima } from "./halaman-sevima";
import { startSyncWorker, type SyncRun } from "./sync-runner";

const LABEL = "kelulusan";
const MAHASISWA_PER_SIMPAN = 500;

type Bersama = { ambil: PengambilSevima; predikat: Map<string, string>; periodeDikenal: Set<number> };

export class KelulusanSyncRun implements SyncRun {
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
         await kelulusanState.writeJob(this.job);
      } catch (error) {
         this.logger.error({ error: (error as Error).message }, `sinkron ${LABEL}: gagal menyimpan status ke Redis`);
      }
   };

   /** Dicatat sebagai jumlah per periode, bukan per NIM, karena status ini dibaca halaman setiap beberapa detik. */
   private catatDilewati = (jumlah: number, alasan: string) => {
      const catatan = `${jumlah} ${alasan}`;
      if (jumlah === 0 || this.job.tidak_dikenal.includes(catatan)) return;

      this.job.tidak_dikenal.push(catatan);
      this.logger.warn({ jumlah }, `sinkron ${LABEL}: ${alasan}`);
   };

   private pasangkan = async (lulusan: Lulusan[]) => {
      const baris: BarisLulusan[] = [];
      for (let awal = 0; awal < lulusan.length; awal += MAHASISWA_PER_SIMPAN) {
         const potongan = lulusan.slice(awal, awal + MAHASISWA_PER_SIMPAN);
         const mahasiswa = await getMahasiswaLulusRepository(
            this.prisma,
            potongan.map(({ nim }) => nim),
         );
         const perNim = new Map(mahasiswa.map((item) => [item.nim, item]));
         for (const item of potongan) {
            const ini = perNim.get(item.nim);
            if (ini) baris.push({ ...item, mahasiswa: ini });
         }
      }

      return baris;
   };

   private kerjakan = async (id_periode: number, { ambil, predikat, periodeDikenal }: Bersama): Promise<HasilHalaman> => {
      const { prisma, job, signal } = this;
      const semua: SevimaKelulusan[] = [];
      const terunduh = await unduhPeriode<SevimaKelulusan>(
         ambil,
         signal,
         "kelulusan",
         id_periode,
         (data) => {
            semua.push(...data);
         },
         "f-id_periode_akademik",
      );
      // Rentang tanggal periode yudisium dihitung dari semua pesertanya, jadi unduhan yang tidak lengkap tidak dipakai.
      if (!terunduh) return { tersimpan: 0, selesai: false };

      const lulusan = petakanLulusan(semua, id_periode);
      const baris = await this.pasangkan(lulusan);
      this.catatDilewati(lulusan.length - baris.length, `NIM periode ${id_periode} tidak ada di SIAKAD`);
      this.catatDilewati(
         baris.filter(({ mahasiswa, tanggal_keluar }) => !mahasiswa.lulus_do && !tanggal_keluar).length,
         `lulusan periode ${id_periode} belum punya tanggal keluar`,
      );
      if (baris.length === 0) return { tersimpan: 0, selesai: !signal.aborted };

      const yudisium = await siapkanPeriodeYudisiumRepository(
         prisma,
         id_periode,
         susunPeriodeYudisium(baris, id_periode).map((item) => ({
            ...item,
            id_prodi: [
               ...new Set(baris.filter((b) => kunciNama(b.yudisium) === kunciNama(item.nama)).map(({ mahasiswa }) => mahasiswa.id_prodi)),
            ],
         })),
         job.started_by,
      );
      const wisuda = await siapkanPeriodeWisudaRepository(prisma, baris, periodeDikenal, job.started_by);

      for (let awal = 0; awal < baris.length && !signal.aborted; awal += MAHASISWA_PER_SIMPAN) {
         const tersimpan = await simpanLulusanRepository(
            prisma,
            baris.slice(awal, awal + MAHASISWA_PER_SIMPAN),
            { id_periode, yudisium, wisuda, predikat },
            job.started_by,
         );
         job.saved_data += tersimpan;
         await this.persist();
      }

      return { tersimpan: 0, selesai: !signal.aborted };
   };

   run = async () => {
      const { prisma, logger, signal, job, donePages, persist, jeda } = this;
      const periode = await getDaftarPeriodeRepository(prisma);
      job.total_page = periode.length;

      const bersama: Bersama = {
         ambil: await buatPengambilSevima({ prisma, job, signal, logger, label: LABEL, persist, ...jeda }),
         predikat: await getPredikatRepository(prisma),
         periodeDikenal: new Set(periode),
      };
      await kerjakanHalaman(
         { state: kelulusanState, job, donePages, signal, persist },
         1,
         (id_periode) => this.kerjakan(id_periode, bersama),
         periode,
      );
   };
}

const MAKS_ALASAN_DITAMPILKAN = 5;
const formatAngka = new Intl.NumberFormat("id-ID");

export const pesanSelesai = ({ saved_data, tidak_dikenal }: SyncJob) => {
   const hasil =
      saved_data > 0 ? `${formatAngka.format(saved_data)} data yudisium, wisuda, dan lulusan ditambahkan` : "Tidak ada data kelulusan baru";
   if (tidak_dikenal.length === 0) return hasil;

   return `${hasil}. Dilewati: ${tidak_dikenal.slice(0, MAKS_ALASAN_DITAMPILKAN).join(", ")}${tidak_dikenal.length > MAKS_ALASAN_DITAMPILKAN ? ", …" : ""}`;
};

export const startSinkronKelulusanWorker = (prisma: PrismaClient, logger: FastifyBaseLogger) =>
   startSyncWorker({
      state: kelulusanState,
      label: LABEL,
      logger,
      createRun: ({ signal, job, donePages }) => new KelulusanSyncRun(prisma, logger, signal, job, donePages),
      completedMessage: pesanSelesai,
      cachePatterns: ["GET:/perkuliahan/*", "GET:/portal/*", "GET:/kemahasiswaan/*", "GET:/akademik/*", "GET:/beranda*"],
   });

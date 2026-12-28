import type { FastifyBaseLogger } from "fastify";
import { PrismaClient } from "../../../generated/prisma/client";
import {
   createJenisSekolahRepository,
   getJenisSekolahRepository,
   type SekolahRow,
   upsertSekolahRepository,
} from "../modules/sinkron-data/repository";
import { sekolahState, type SyncJob } from "../modules/sinkron-data/sync-state";
import { prosesSemuaHalamanSevima } from "./halaman-sevima";
import { startSyncWorker, type SyncRun } from "./sync-runner";

type SevimaSekolah = {
   npsn: string;
   nama_sekolah: string;
   alamat: string;
   rt: string;
   rw: string;
   kode_pos: string;
   telepon: string;
   email: string;
   website: string;
   nama_jenis_institusi: string;
   akreditasi: string;
};

const clean = (value: unknown) => {
   if (value === null || value === undefined) return null;
   const text = String(value).trim();
   return text === "" ? null : text;
};

/** Satu proses sinkronisasi: status job, halaman selesai, dan pemetaan data sekolah. */
class SekolahSyncRun implements SyncRun {
   constructor(
      private readonly prisma: PrismaClient,
      private readonly logger: FastifyBaseLogger,
      private readonly signal: AbortSignal,
      readonly job: SyncJob,
      private readonly donePages: Set<number>,
   ) {}

   persist = async () => {
      try {
         await sekolahState.writeJob(this.job);
      } catch (error) {
         this.logger.error({ error: (error as Error).message }, "sinkron sekolah: gagal menyimpan status ke Redis");
      }
   };

   run = async () => {
      const { prisma, logger, signal, job, donePages, persist } = this;

      // Disimpan sebagai Promise agar worker paralel tidak membuat jenis_sekolah yang sama dua kali.
      const jenisMap = new Map<string, Promise<string>>(
         (await getJenisSekolahRepository(prisma)).map((row) => [String(row.nama).trim().toUpperCase(), Promise.resolve(row.id)]),
      );

      const resolveJenis = async (nama: string | null) => {
         if (!nama) return null;
         const key = nama.toUpperCase();
         if (!jenisMap.has(key)) {
            jenisMap.set(
               key,
               createJenisSekolahRepository(prisma, nama).then((row) => row.id),
            );
         }
         return (await jenisMap.get(key)) ?? null;
      };

      const simpanHalaman = async (data: SevimaSekolah[]) => {
         const rows = new Map<string, SekolahRow>();

         for (const a of data) {
            const npsn = clean(a.npsn);
            const nama = clean(a.nama_sekolah);
            if (!npsn || !nama) continue;

            const rt = clean(a.rt);
            const rw = clean(a.rw);
            const kodePos = clean(a.kode_pos);
            const akreditasi = clean(a.akreditasi)?.toUpperCase() ?? null;

            rows.set(npsn, {
               npsn,
               nama,
               alamat: clean(a.alamat),
               rt: rt && rt.length <= 2 ? rt : null,
               rw: rw && rw.length <= 2 ? rw : null,
               kode_pos: kodePos && /^\d{1,5}$/.test(kodePos) ? kodePos : null,
               telepon: clean(a.telepon),
               email: clean(a.email),
               website: clean(a.website),
               akreditasi: akreditasi && ["A", "B", "C"].includes(akreditasi) ? akreditasi : null,
               id_jenis_sekolah: await resolveJenis(clean(a.nama_jenis_institusi)),
            });
         }

         return await upsertSekolahRepository(prisma, [...rows.values()]);
      };

      await prosesSemuaHalamanSevima<SevimaSekolah>({
         prisma,
         state: sekolahState,
         job,
         donePages,
         signal,
         logger,
         label: "sekolah",
         endpoint: "sekolah",
         persist,
         simpanHalaman,
      });
   };
}

export const startSinkronSekolahWorker = (prisma: PrismaClient, logger: FastifyBaseLogger) =>
   startSyncWorker({
      state: sekolahState,
      label: "sekolah",
      logger,
      createRun: ({ signal, job, donePages }) => new SekolahSyncRun(prisma, logger, signal, job, donePages),
      completedMessage: (job) => `${job.saved_data} data sekolah tersimpan`,
      cachePatterns: ["GET:/referensi/pendidikan/sekolah*", "GET:/pendaftar*", "GET:/portal/pendaftaran*", "GET:/dashboard*"],
   });

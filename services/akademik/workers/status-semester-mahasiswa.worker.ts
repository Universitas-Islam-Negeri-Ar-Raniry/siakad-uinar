import fs from "fs";
import path from "path";
import { PrismaClient } from "../../../generated/prisma/client";
import { publishToQueue, startQueueConsumer } from "../helpers/rabbitmq.helper";
import { getJob, updateJob } from "../helpers/rabbit-job.helper";
import {
   getBatchMahasiswaStatusSemesterRepository,
   getLastInsertDosenPembimbingRepository,
   getLastInsertPeriodeBimbinganRepository,
   getTotalRiwayatPendidikanRepository,
   getValidReferencesRepository,
   syncDosenPembimbingRepository,
   syncPembimbingAkademikRepository,
   syncPeriodeDosenPembimbingRepository,
   syncStatusSemesterMahasiswaRepository,
} from "../modules/settings/sync/status-semester-mahasiswa/repository";
import { fetchSevimaWithRetry } from "../helpers/sevima-sync.helper";
import { StatusSemesterPayload } from "../../types/status_semester";
import { DateHelper } from "../common/date";
import { mapWithConcurrency } from "./common";

const QUEUE_NAME = "sync-status-semester-mahasiswa";
const DLQ_NAME = "sync-status-semester-mahasiswa-dlq";
const MAX_RETRIES = 3;
const CURSOR_FILE_PATH = path.join(__dirname, "./cursor/status-semester-mahasiswa.json");
const BATCH_SIZE = Number(process.env.STATUS_SEMESTER_BATCH_SIZE ?? 25);
const FETCH_CONCURRENCY = Number(process.env.STATUS_SEMESTER_FETCH_CONCURRENCY ?? 5);

interface Cursor {
   lastId: string;
   processed?: number;
}

const SPINNER_FRAMES = ["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"];
let spinnerFrame = 0;

const renderProgressBar = (current: number, total: number): void => {
   const percent = total > 0 ? Math.max(0, Math.min(100, Math.round((current / total) * 100))) : 0;
   const width = 40;
   const filled = Math.round((percent / 100) * width);
   const bar = "█".repeat(filled) + "░".repeat(width - filled);
   const spinner = SPINNER_FRAMES[spinnerFrame % SPINNER_FRAMES.length];
   spinnerFrame++;
   process.stdout.write(`\r${spinner} Sync Status Semester Mahasiswa: [${bar}] ${percent}% (${current}/${total})`);
};

const readCursor = (): Cursor | undefined => {
   try {
      const data = fs.readFileSync(CURSOR_FILE_PATH, "utf-8");
      return JSON.parse(data) as Cursor;
   } catch {
      return undefined;
   }
};

const writeCursor = (cursor: Cursor): void => {
   fs.writeFileSync(CURSOR_FILE_PATH, JSON.stringify(cursor, null, 2), "utf-8");
};

interface SevimaResponse {
   id_periode: string;
   semester_mahasiswa: string;
   id_status_mahasiswa: string;
   ips: string;
   ipk: string;
   sks_semester: string;
   sks_total: string;
   sks_lulus: string;
   ipk_lulus: string;
   nip_dosen_pembimbing: string;
   dosen_pembimbing: string;
   nomor_sk: string;
   tanggal_sk: string;
}

const getDataDariSevima = async (nim: string): Promise<{ data: SevimaResponse[] }> => {
   const response = await fetchSevimaWithRetry<{
      data: Array<{
         attributes: SevimaResponse;
      }>;
   }>({
      endpoint: `mahasiswa/${nim}/perwalian`,
   });

   return {
      data:
         response?.data?.map((item) => ({
            ...item.attributes,
         })) ?? [],
   };
};

const processMessage = async (prisma: PrismaClient, jobId: string, username: string | undefined): Promise<boolean> => {
   const cursor = readCursor();

   // Kursor lama (sebelum id riwayat_pendidikan jadi uuid) berisi angka: mulai ulang dari awal.
   const kursorValid = typeof cursor?.lastId === "string";
   let lastId = kursorValid ? (cursor?.lastId ?? "") : "";
   let processed = kursorValid ? (cursor?.processed ?? 0) : 0;

   const totalRiwayatPendidikan = await getTotalRiwayatPendidikanRepository(prisma);
   const validReferences = await getValidReferencesRepository(prisma);

   while (true) {
      const currentJob = await getJob(prisma, jobId);
      if (!currentJob || currentJob.status === "failed") {
         console.log(`\n[Worker] Job ${jobId} dibatalkan, menghentikan proses.`);
         return true;
      }

      const batch = await getBatchMahasiswaStatusSemesterRepository(prisma, lastId, BATCH_SIZE);

      if (batch.length === 0) {
         break;
      }

      const perwalianResults = await mapWithConcurrency(batch, FETCH_CONCURRENCY, async (riwayatPendidikan) => {
         const sevima = await getDataDariSevima(String(riwayatPendidikan.nim));

         return { riwayatPendidikan, sevima };
      });

      await prisma.$transaction(async (tx) => {
         for (const { riwayatPendidikan, sevima } of perwalianResults) {
            const payloadStatusSemester: StatusSemesterPayload[] = [];

            if (sevima?.data?.length > 0) {
               payloadStatusSemester.push(
                  ...sevima.data
                     .filter(
                        (item) =>
                           validReferences.validStatusMahasiswa.has(item.id_status_mahasiswa) &&
                           validReferences.validPeriode.has(Number(item.id_periode)) &&
                           validReferences.validPembiayaan.has(1),
                     )
                     .map((item): StatusSemesterPayload => ({
                        id_riwayat_pendidikan: riwayatPendidikan.id,
                        id_semester: Number(item.id_periode),
                        semester: Number(item.semester_mahasiswa),
                        id_status_mahasiswa: item.id_status_mahasiswa,
                        ips: Number(item.ips),
                        ipk: Number(item.ipk),
                        sks_semester: Number(item.sks_semester),
                        total_sks: Number(item.sks_total),
                        biaya_kuliah_smt: 0,
                        id_pembiayaan: 1,
                        create_at: DateHelper.now(),
                        user_modified: username,
                        total_sks_lulus: Number(item.sks_lulus),
                        ipk_lulus: Number(item.ipk_lulus),
                     })),
               );

               if (payloadStatusSemester.length > 0) {
                  await syncStatusSemesterMahasiswaRepository(tx as PrismaClient, payloadStatusSemester);
               }

               const payloadDosenPembimbing = [
                  ...new Map(
                     sevima.data
                        .filter((item) => item.nip_dosen_pembimbing)
                        .map((item) => [
                           item.nip_dosen_pembimbing,
                           {
                              nip: item.nip_dosen_pembimbing,
                              nama: item.dosen_pembimbing,
                           },
                        ]),
                  ).values(),
               ];

               if (payloadDosenPembimbing.length > 0) {
                  await syncDosenPembimbingRepository(tx as PrismaClient, payloadDosenPembimbing);
               }

               const groupNIPDosenPembimbing = payloadDosenPembimbing.map((item) => item.nip);

               const lastInsertDosenPembimbing = await getLastInsertDosenPembimbingRepository(tx as PrismaClient, groupNIPDosenPembimbing);

               const mapLastDosenPembimbing = Object.fromEntries(lastInsertDosenPembimbing.map((item) => [item.nip, item.id]));

               const payloadPeriodeBimbingan =
                  sevima.data
                     .map((item) => ({
                        id_dosen_pembimbing: mapLastDosenPembimbing[item.nip_dosen_pembimbing],
                        id_periode: Number(item.id_periode),
                        nomor_sk: item.nomor_sk,
                        tanggal_sk: item.tanggal_sk ? new Date(item.tanggal_sk) : undefined,
                        create_at: DateHelper.now(),
                        user_modified: username,
                     }))
                     .filter((item) => item.id_dosen_pembimbing != null) ?? [];

               if (payloadPeriodeBimbingan.length > 0) {
                  await syncPeriodeDosenPembimbingRepository(tx as PrismaClient, payloadPeriodeBimbingan);
               }

               const lastInsertPeriodeBimbingan = await getLastInsertPeriodeBimbinganRepository(
                  tx as PrismaClient,
                  lastInsertDosenPembimbing.map((item) => item.id),
               );

               const mapLastPeriodeBimbingan = Object.fromEntries(
                  lastInsertPeriodeBimbingan.map((item) => [String(item.id_periode), item.id]),
               );

               const payloadPembimbingAkademik = sevima.data
                  .map((item) => ({
                     id_riwayat_pendidikan: riwayatPendidikan.id,
                     id_periode_bimbingan: mapLastPeriodeBimbingan[item.id_periode],
                     create_at: DateHelper.now(),
                     user_modified: username,
                  }))
                  .filter((item) => item.id_periode_bimbingan != null);

               if (payloadPembimbingAkademik.length > 0) {
                  await syncPembimbingAkademikRepository(tx as PrismaClient, payloadPembimbingAkademik);
               }
            }
         }
      });

      lastId = batch[batch.length - 1].id;
      processed += batch.length;
      renderProgressBar(processed, totalRiwayatPendidikan);

      writeCursor({
         lastId,
         processed,
      });
   }

   renderProgressBar(totalRiwayatPendidikan, totalRiwayatPendidikan);
   process.stdout.write("\n");

   writeCursor({
      lastId: "",
      processed: 0,
   });

   return true;
};

const isTransientError = (error: unknown): boolean => {
   const message = error instanceof Error ? error.message : String(error);
   return /429|5\d{2}|ECONNREFUSED|ETIMEDOUT|fetch failed|non-JSON response|invalid JSON/i.test(message);
};

export const startStatusSemesterWorker = async (prisma: PrismaClient) => {
   await startQueueConsumer({
      queue: QUEUE_NAME,
      dlq: DLQ_NAME,
      onMessage: async (msg, channel) => {
         if (!msg) return;

         const retryCount = (msg.properties.headers?.["x-retry-count"] as number) ?? 0;
         const payload = JSON.parse(msg.content.toString());
         const { jobId } = payload;

         const existingJob = await getJob(prisma, jobId);
         if (!existingJob) {
            console.warn(`[Worker] Job ${jobId} tidak ditemukan di database, skip.`);
            channel.ack(msg);
            return;
         }

         if (existingJob.status === "failed" || existingJob.status === "completed") {
            console.warn(`[Worker] Job ${jobId} sudah ${existingJob.status}, skip.`);
            channel.ack(msg);
            return;
         }

         await updateJob(prisma, jobId, { status: "processing" });
         channel.ack(msg);

         try {
            const cursor = readCursor();
            console.log(`[Worker] Memproses sync (attempt ${retryCount + 1}, cursor: ${cursor?.lastId ?? 0})...`);

            await processMessage(prisma, jobId, payload.username);

            const cancelledJob = await getJob(prisma, jobId);
            if (cancelledJob?.status === "failed") {
               console.log(`[Worker] Job ${jobId} dibatalkan.`);
               return;
            }

            await updateJob(prisma, jobId, { status: "completed" });
            console.log(`[Worker] Sync selesai.`);
         } catch (error) {
            console.error(`[Worker] Error (attempt ${retryCount + 1}):`, error);

            if (retryCount < MAX_RETRIES && isTransientError(error)) {
               await publishToQueue(QUEUE_NAME, payload, { headers: { "x-retry-count": retryCount + 1 } });
               await updateJob(prisma, jobId, { status: "queued" });
               console.log(`[Worker] Message di-requeue (attempt ${retryCount + 1}/${MAX_RETRIES}).`);
            } else {
               const errorMessage = error instanceof Error ? error.message : String(error);
               await updateJob(prisma, jobId, { status: "failed", error: errorMessage });
               await publishToQueue(DLQ_NAME, { ...payload, error: errorMessage });
               console.log(`[Worker] Message gagal permanent, dikirim ke DLQ.`);
            }
         }
      },
   });
};

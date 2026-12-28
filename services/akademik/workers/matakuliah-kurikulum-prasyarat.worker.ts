import fs from "fs";
import path from "path";
import { PrismaClient } from "../../../generated/prisma/client";
import { publishToQueue, startQueueConsumer } from "../helpers/rabbitmq.helper";
import { getJob, updateJob } from "../helpers/rabbit-job.helper";
import { fetchSevimaWithRetry } from "../helpers/sevima-sync.helper";
import {
   getBatchMatakuliahKurikulumRepository,
   getIDMatakuliahKurikulum,
   getTotalMatakuliahKurikulumRepository,
   submitMatakuliahPrasyaratRepository,
   upsertParentPrasyaratRepository,
} from "../modules/settings/sync/matakuliah-kurikulum-prasyarat/repository";
import { MatakuliahPrasyaratPayload } from "../../types/matakuliah_prasyarat";
import { DateHelper } from "../common/date";
import { mapWithConcurrency } from "./common";
import { ID_JENIS_SYARAT_MATKUL_PRASYARAT } from "../modules/perkuliahan/kurikulum/kurikulum-prodi/constants";

const QUEUE_NAME = "sync-matakuliah-kurikulum-prasyarat";
const DLQ_NAME = "sync-matakuliah-kurikulum-prasyarat-dlq";
const MAX_RETRIES = 3;
const CURSOR_FILE_PATH = path.join(__dirname, "./cursor/matakuliah-kurikulum-prasyarat.json");
const BATCH_SIZE = Number(process.env.PRASYARAT_BATCH_SIZE ?? 25);
const FETCH_CONCURRENCY = Number(process.env.PRASYARAT_FETCH_CONCURRENCY ?? 5);

const jenisSyarat: Record<string, string> = {
   P: ID_JENIS_SYARAT_MATKUL_PRASYARAT.SUDAH_LULUS,
   K: ID_JENIS_SYARAT_MATKUL_PRASYARAT.SUDAH_DITEMPUH,
   S: ID_JENIS_SYARAT_MATKUL_PRASYARAT.SEDANG_DITEMPUH,
};

interface Cursor {
   lastID: string;
   processed: number;
}

const SPINNER_FRAMES = ["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"];
let spinnerFrame = 0;

const renderProgressBar = (current: number, total: number): void => {
   const percent = total > 0 ? Math.max(0, Math.min(100, Math.round((current / total) * 100))) : 0;
   const width = 50;
   const filled = Math.round((percent / 100) * width);
   const bar = "█".repeat(filled) + "░".repeat(width - filled);
   const spinner = SPINNER_FRAMES[spinnerFrame % SPINNER_FRAMES.length];
   spinnerFrame++;
   process.stdout.write(`\r${spinner} Sync Mata Kuliah Prasyarat Kurikulum: [${bar}] ${percent}% (${current}/${total})`);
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
   jenis_prasyarat: string;
   kode_mata_kuliah_syarat: string;
   id_program_studi: string;
   id_kurikulum: string;
}

const getDataDariSevima = async (
   id_program_studi: string,
   kode_mata_kuliah: string,
   id_kurikulum: string,
): Promise<{ data: SevimaResponse[] }> => {
   const response = await fetchSevimaWithRetry<{
      data: Array<{
         attributes: SevimaResponse;
      }>;
   }>({
      endpoint: `prasyarat-mata-kuliah`,
      query: {
         "f-id_program_studi": id_program_studi,
         "f-kode_mata_kuliah": kode_mata_kuliah,
         "f-id_kurikulum": id_kurikulum,
      },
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

   // Kursor lama (sebelum id matakuliah_kurikulum jadi uuid) berisi angka: mulai ulang dari awal.
   let lastID = typeof cursor?.lastID === "string" ? cursor.lastID : "";
   let processed = typeof cursor?.lastID === "string" ? (cursor.processed ?? 0) : 0;

   const totalMatakuliahKurikulum = await getTotalMatakuliahKurikulumRepository(prisma);

   while (true) {
      const currentJob = await getJob(prisma, jobId);

      if (!currentJob || currentJob.status === "failed") {
         console.log(`\n[Worker] Job ${jobId} dibatalkan, menghentikan proses.`);
         return true;
      }

      const batch = await getBatchMatakuliahKurikulumRepository(prisma, lastID, BATCH_SIZE);

      if (batch.length === 0) {
         break;
      }

      const prasyaratResults = await mapWithConcurrency(batch, FETCH_CONCURRENCY, async (matakuliahKurikulum) => {
         const sevima = await getDataDariSevima(
            String(matakuliahKurikulum.program_studi.kode),
            String(matakuliahKurikulum.matakuliah.kode),
            String(matakuliahKurikulum.kurikulum_prodi.tahun_kurikulum.tahun),
         );

         if (!sevima?.data?.length) {
            return null;
         }

         const kodeMatakuliahSyarat = sevima.data.map((item) => item.kode_mata_kuliah_syarat);

         const IDMatakuliahKurikulum = await getIDMatakuliahKurikulum(
            prisma,
            kodeMatakuliahSyarat,
            matakuliahKurikulum.id_program_studi,
            matakuliahKurikulum.kurikulum_prodi.id_tahun_kurikulum,
         );

         return { matakuliahKurikulum, sevimaData: sevima.data, IDMatakuliahKurikulum };
      });

      const pendingPrasyarat = prasyaratResults.filter((item) => item !== null);

      if (pendingPrasyarat.length > 0) {
         await prisma.$transaction(async (tx) => {
            const payloadMatakuliahPrasyarat: MatakuliahPrasyaratPayload[] = [];

            for (const { matakuliahKurikulum, sevimaData, IDMatakuliahKurikulum } of pendingPrasyarat) {
               const IDParentPrasyarat = await upsertParentPrasyaratRepository(tx as PrismaClient, matakuliahKurikulum.id);

               for (const item of sevimaData) {
                  payloadMatakuliahPrasyarat.push({
                     id_parent_prasyarat: IDParentPrasyarat?.id,
                     id_matakuliah_kurikulum:
                        IDMatakuliahKurikulum[item.id_program_studi]?.[item.id_kurikulum]?.[item.kode_mata_kuliah_syarat],
                     id_jenis_syarat_matkul_prasyarat: jenisSyarat[item.jenis_prasyarat],
                     create_at: DateHelper.now(),
                     user_modified: username,
                  });
               }
            }

            if (payloadMatakuliahPrasyarat.length > 0) {
               await submitMatakuliahPrasyaratRepository(tx as PrismaClient, payloadMatakuliahPrasyarat);
            }
         });
      }

      lastID = batch[batch.length - 1].id;
      processed += batch.length;
      writeCursor({ lastID, processed });

      renderProgressBar(processed, totalMatakuliahKurikulum);
   }

   writeCursor({ lastID: "", processed: 0 });

   renderProgressBar(totalMatakuliahKurikulum, totalMatakuliahKurikulum);
   process.stdout.write("\n");

   return true;
};

const isTransientError = (error: unknown): boolean => {
   const message = error instanceof Error ? error.message : String(error);
   return /429|5\d{2}|ECONNREFUSED|ETIMEDOUT|fetch failed|non-JSON response|invalid JSON/i.test(message);
};

export const startMatakuliahPrasyaratKurikulumProdiWorker = async (prisma: PrismaClient) => {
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
            console.log(`[Worker] Memproses sync (attempt ${retryCount + 1}, cursor: ${cursor?.lastID ?? 0})...`);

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

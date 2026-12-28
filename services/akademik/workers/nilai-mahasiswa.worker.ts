import fs from "fs";
import path from "path";
import { PrismaClient } from "../../../generated/prisma/client";
import { publishToQueue, startQueueConsumer } from "../helpers/rabbitmq.helper";
import { getJob, updateJob } from "../helpers/rabbit-job.helper";
import {
   getDataKRSDetailRepository,
   getMappedKRSDetailIDRepository,
   getTotalKRSDetailRepository,
   updateKRSDetailRepository,
} from "../modules/settings/sync/nilai-mahasiswa/repository";
import { fetchSevimaWithRetry } from "../helpers/sevima-sync.helper";
import { KrsDetailPayload } from "../../types/krs_detail";
import { IyaTidak } from "../../types/iya_tidak";
import { LulusMatkul } from "../../types/lulus_matkul";

const QUEUE_NAME = "sync-nilai-mahasiswa";
const DLQ_NAME = "sync-nilai-mahasiswa-dlq";
const MAX_RETRIES = 3;
const CURSOR_FILE_PATH = path.join(__dirname, "./cursor/nilai-mahasiswa.json");

interface Cursor {
   lastID: string;
   processed: number;
}

interface LegacyCursor {
   lastID: number;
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
   process.stdout.write(`\r${spinner} Sync KHS: [${bar}] ${percent}% (${current}/${total})`);
};

const readCursor = (): Cursor | LegacyCursor | undefined => {
   try {
      const data = fs.readFileSync(CURSOR_FILE_PATH, "utf-8");
      const cursor = JSON.parse(data) as { lastID?: unknown; processed?: unknown };
      if (typeof cursor.lastID === "string") {
         return {
            lastID: cursor.lastID,
            processed: typeof cursor.processed === "number" && Number.isFinite(cursor.processed) ? cursor.processed : 0,
         };
      }

      return typeof cursor.lastID === "number" && Number.isSafeInteger(cursor.lastID) && cursor.lastID >= 0
         ? { lastID: cursor.lastID }
         : undefined;
   } catch {
      return undefined;
   }
};

const writeCursor = (cursor: Cursor): void => {
   fs.writeFileSync(CURSOR_FILE_PATH, JSON.stringify(cursor, null, 2), "utf-8");
};

interface SevimaResponse {
   updated_at: string;
   nilai_huruf: string;
   nilai_angka: string;
   sks: string;
   is_pakai: string;
   is_lulus: string;
   nilai_numerik: string;
}

const getDataDariSevima = async (nim: string, id_periode: string, kode_matkul: string): Promise<{ data: SevimaResponse[] }> => {
   const response = await fetchSevimaWithRetry<{
      data: Array<{
         attributes: SevimaResponse;
      }>;
   }>({
      endpoint: `mahasiswa/${nim}/khs`,
      query: {
         "f-id_periode": id_periode,
         "f-kode_mata_kuliah": kode_matkul,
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

   let lastID = "";
   let processed = 0;
   if (typeof cursor?.lastID === "string") {
      lastID = cursor.lastID;
      processed = "processed" in cursor ? cursor.processed : 0;
   } else if (typeof cursor?.lastID === "number" && cursor.lastID > 0) {
      const migratedID = await getMappedKRSDetailIDRepository(prisma, cursor.lastID);
      if (migratedID) {
         lastID = migratedID;
      } else {
         console.warn("[Worker] Cursor ID lama tidak memiliki pemetaan; sinkronisasi dimulai ulang dari awal.");
      }
   }

   const totalKRSDetail = await getTotalKRSDetailRepository(prisma);

   while (true) {
      const currentJob = await getJob(prisma, jobId);

      if (!currentJob || currentJob.status === "failed") {
         console.log(`\n[Worker] Job ${jobId} dibatalkan, menghentikan proses.`);

         return true;
      }

      const dataKRSDetail = await getDataKRSDetailRepository(prisma, lastID);

      if (dataKRSDetail.length === 0) {
         break;
      }

      if (dataKRSDetail.length > 0) {
         for (const item of dataKRSDetail) {
            const sevima = await getDataDariSevima(
               item.krs.riwayat_pendidikan.nim,
               String(item.krs.id_periode),
               item.kelas_kuliah.matakuliah.kode,
            );

            const payloadKRSDetail: Array<Partial<KrsDetailPayload> & { id: string }> = [];

            if (sevima.data.length > 0) {
               for (const krs of sevima.data) {
                  payloadKRSDetail.push({
                     id: item.id,
                     nilai_angka: Number(krs.nilai_numerik) ?? 0,
                     nilai_huruf: krs.nilai_huruf,
                     is_lulus: (krs.is_lulus === "1" ? "LULUS" : "TIDAK_LULUS") as LulusMatkul,
                     update_at: krs.updated_at ? new Date(krs.updated_at) : undefined,
                     user_modified: username,
                     nilai_indeks: Number(krs.nilai_angka) ?? 0,
                     nilai_bobot: (Number(krs.sks) * Number(krs.nilai_angka) || 0) ?? 0,
                     transkrip: (krs.is_pakai === "1" ? "IYA" : "TIDAK") as IyaTidak,
                  });
               }
            }

            if (payloadKRSDetail.length > 0) {
               await updateKRSDetailRepository(prisma, payloadKRSDetail);
            }

            // Commit cursor setelah proses item berhasil
            lastID = item.id;
            processed++;

            writeCursor({ lastID, processed });

            renderProgressBar(processed, totalKRSDetail);
         }
      }
   }

   renderProgressBar(totalKRSDetail, totalKRSDetail);

   process.stdout.write("\n");

   writeCursor({ lastID: "", processed: 0 });

   return true;
};

const isTransientError = (error: unknown): boolean => {
   const message = error instanceof Error ? error.message : String(error);
   return /429|5\d{2}|ECONNREFUSED|ETIMEDOUT|fetch failed|non-JSON response|invalid JSON/i.test(message);
};

export const startNilaiMahasiswaWorker = async (prisma: PrismaClient) => {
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

import fs from "fs";
import path from "path";
import { PrismaClient } from "../../../generated/prisma/client";
import { publishToQueue, startQueueConsumer } from "../helpers/rabbitmq.helper";
import { getJob, updateJob } from "../helpers/rabbit-job.helper";
import { fetchSevimaWithRetry } from "../helpers/sevima-sync.helper";
import {
   getProgramStudiRepository,
   getTahunKurikulumRepository,
   getTotalProgramStudiRepository,
   syncKurikulumProdiRepository,
} from "../modules/settings/sync/kurikulum-program-studi/repository";
import { KurikulumProdiPayload } from "../../types/kurikulum_prodi";
import { DateHelper } from "../common/date";
import { JenisKurikulum } from "../../types/jenis_kurikulum";

const QUEUE_NAME = "sync-kurikulum-program-studi";
const DLQ_NAME = "sync-kurikulum-program-studi-dlq";
const MAX_RETRIES = 3;
const CURSOR_FILE_PATH = path.join(__dirname, "./cursor/kurikulum-program-studi.json");

interface Cursor {
   lastKodeProgramStudi: string;
   last_page: number;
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
   process.stdout.write(`\r${spinner} Sync Kurikulum Program Studi: [${bar}] ${percent}% (${current}/${total})`);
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
   id_kurikulum: string;
}

const getDataDariSevima = async (id_program_studi: string, page: string): Promise<{ data: SevimaResponse[] }> => {
   const response = await fetchSevimaWithRetry<{
      data: Array<{
         attributes: SevimaResponse;
      }>;
   }>({
      endpoint: `kurikulum`,
      query: {
         page,
         "f-id_program_studi": id_program_studi,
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

   let lastKodeProgramStudi = cursor?.lastKodeProgramStudi ?? "";
   let last_page = cursor?.last_page ?? 1;

   const [tahunKurikulum, totalProgramStudi] = await Promise.all([
      getTahunKurikulumRepository(prisma),
      getTotalProgramStudiRepository(prisma),
   ]);

   const mappingTahunKurikulum = Object.fromEntries(tahunKurikulum.map((item) => [String(item.tahun), item.id]));

   while (true) {
      const currentJob = await getJob(prisma, jobId);

      if (!currentJob || currentJob.status === "failed") {
         console.log(`\n[Worker] Job ${jobId} dibatalkan, menghentikan proses.`);
         return true;
      }

      const localProgramStudi = await getProgramStudiRepository(prisma, lastKodeProgramStudi);

      // Semua program studi selesai
      if (!localProgramStudi) {
         break;
      }

      const sevima = await getDataDariSevima(String(localProgramStudi.kode), String(last_page));

      const data = sevima.data ?? [];

      // Masih ada data pada halaman ini
      if (data.length > 0) {
         const payloadKurikulumProdi: KurikulumProdiPayload[] = [];

         const mapKurikulum = [...new Set(data.map((item) => String(item.id_kurikulum)))].sort((a, b) => Number(a) - Number(b));

         for (const tahun of mapKurikulum) {
            payloadKurikulumProdi.push({
               id_tahun_kurikulum: mappingTahunKurikulum[tahun],
               id_program_studi: localProgramStudi.id,
               jenis: (["2024", "2005", "2026"].includes(tahun) ? "OBE" : "NON_OBE") as JenisKurikulum,
               target_cpl: 0,
               target_cpmk: 0,
               create_at: DateHelper.now(),
               user_modified: username,
            });
         }

         if (payloadKurikulumProdi.length > 0) {
            await syncKurikulumProdiRepository(prisma, payloadKurikulumProdi);
         }

         // lanjut halaman berikutnya
         last_page++;

         writeCursor({
            lastKodeProgramStudi,
            last_page,
         });

         continue;
      }

      // Halaman sudah habis -> pindah ke program studi berikutnya
      lastKodeProgramStudi = localProgramStudi.kode;
      last_page = 1;

      writeCursor({
         lastKodeProgramStudi,
         last_page,
      });

      renderProgressBar(await getTotalProgramStudiRepository(prisma, lastKodeProgramStudi), totalProgramStudi);
   }

   // Reset cursor
   writeCursor({
      lastKodeProgramStudi: "",
      last_page: 1,
   });

   renderProgressBar(totalProgramStudi, totalProgramStudi);
   process.stdout.write("\n");

   return true;
};

const isTransientError = (error: unknown): boolean => {
   const message = error instanceof Error ? error.message : String(error);
   return /429|5\d{2}|ECONNREFUSED|ETIMEDOUT|fetch failed|non-JSON response|invalid JSON/i.test(message);
};

export const startKurikulumProdiWorker = async (prisma: PrismaClient) => {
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
            console.log(`[Worker] Memproses sync (attempt ${retryCount + 1}, cursor: ${cursor?.lastKodeProgramStudi ?? ""})...`);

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

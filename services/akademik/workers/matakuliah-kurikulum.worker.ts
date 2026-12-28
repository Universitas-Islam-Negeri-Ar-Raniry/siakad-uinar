import fs from "fs";
import path from "path";
import { PrismaClient } from "../../../generated/prisma/client";
import { publishToQueue, startQueueConsumer } from "../helpers/rabbitmq.helper";
import { getJob, updateJob } from "../helpers/rabbit-job.helper";
import { fetchSevimaWithRetry } from "../helpers/sevima-sync.helper";
import {
   getKurikulumProdiCountThroughIDRepository,
   getKurikulumProdiRepository,
   getMappedKurikulumProdiIDRepository,
   getMatakuliahRepository,
   getTotalKurikulumProdiRepository,
   syncMatakuliahKurikulumRepository,
} from "../modules/settings/sync/matakuliah-kurikulum/repository";
import { MatakuliahKurikulumPayload } from "../../types/matakuliah_kurikulum";
import { IyaTidak } from "../../types/iya_tidak";
import { StatusMkKurikulum } from "../../types/status_mk_kurikulum";
import { GenapGanjil } from "../../types/genap_ganjil";
import { ID_SKALA_NILAI_C } from "../modules/perkuliahan/kurikulum/kurikulum-prodi/constants";

const QUEUE_NAME = "sync-matakuliah-kurikulum";
const DLQ_NAME = "sync-matakuliah-kurikulum-dlq";
const MAX_RETRIES = 3;
const CURSOR_FILE_PATH = path.join(__dirname, "./cursor/matakuliah-kurikulum.json");

interface Cursor {
   lastIDKurikulumProdi: string | number;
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
   process.stdout.write(`\r${spinner} Sync Mata Kuliah Kurikulum Program Studi: [${bar}] ${percent}% (${current}/${total})`);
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
   id_program_studi: string;
   program_studi: string;
   id_kurikulum: string;
   kode_mata_kuliah: string;
   mata_kuliah: string;
   mata_kuliah_en: string;
   id_jenis_mata_kuliah: string;
   jenis_mata_kuliah: string;
   semester: string;
   is_paket: string;
   sks: string;
   wajib_pilihan: string;
   is_deleted: string;
   created_at: string;
   updated_at: string;
}

const getDataDariSevima = async (id_program_studi: string, id_kurikulum: string, page: string): Promise<{ data: SevimaResponse[] }> => {
   const response = await fetchSevimaWithRetry<{
      data: Array<{
         attributes: SevimaResponse;
      }>;
   }>({
      endpoint: `kurikulum`,
      query: {
         page,
         "f-id_program_studi": id_program_studi,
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

   let lastIDKurikulumProdi = "";
   let last_page = cursor?.last_page ?? 1;
   const totalKurikulumProdi = await getTotalKurikulumProdiRepository(prisma);
   let currentKurikulumProdi = 0;

   const savedCursor = cursor?.lastIDKurikulumProdi;
   if (typeof savedCursor === "number" || (typeof savedCursor === "string" && /^\d+$/.test(savedCursor))) {
      const oldID = Number(savedCursor);
      if (oldID > 0) {
         const mappedID = await getMappedKurikulumProdiIDRepository(prisma, oldID);
         if (mappedID) {
            lastIDKurikulumProdi = mappedID;
            currentKurikulumProdi = await getKurikulumProdiCountThroughIDRepository(prisma, mappedID);
         } else {
            console.warn(`[Worker] Mapping UUID kurikulum_prodi untuk cursor lama ${oldID} tidak ditemukan; sinkronisasi dimulai ulang.`);
            last_page = 1;
         }
      }
   } else if (typeof savedCursor === "string" && savedCursor) {
      lastIDKurikulumProdi = savedCursor;
      currentKurikulumProdi = await getKurikulumProdiCountThroughIDRepository(prisma, savedCursor);
   }

   while (true) {
      const currentJob = await getJob(prisma, jobId);

      if (!currentJob || currentJob.status === "failed") {
         console.log(`\n[Worker] Job ${jobId} dibatalkan, menghentikan proses.`);
         return true;
      }

      const localKurikulumProdi = await getKurikulumProdiRepository(prisma, lastIDKurikulumProdi);

      // Semua kurikulum selesai diproses
      if (!localKurikulumProdi) {
         break;
      }

      const sevima = await getDataDariSevima(
         String(localKurikulumProdi.program_studi.kode),
         String(localKurikulumProdi.tahun_kurikulum.tahun),
         String(last_page),
      );

      const data = sevima.data ?? [];

      // Masih ada data pada halaman ini
      if (data.length > 0) {
         const groupKodeMatkul = [...new Set(data.map((item) => item.kode_mata_kuliah))];

         const existMatakuliah = await getMatakuliahRepository(prisma, groupKodeMatkul);

         const mapMatakuliah = Object.fromEntries(existMatakuliah.map((item) => [item.kode, item.id]));

         const payloadMatakuliahKurikulum: MatakuliahKurikulumPayload[] = data
            .filter((item) => mapMatakuliah[item.kode_mata_kuliah])
            .map((item) => ({
               id_program_studi: localKurikulumProdi.program_studi.id,
               id_matakuliah: mapMatakuliah[item.kode_mata_kuliah],
               semester: Number(item.semester),
               nilai_min: ID_SKALA_NILAI_C,
               status: (item.wajib_pilihan === "W" ? "WAJIB" : "PILIHAN") as StatusMkKurikulum,
               id_kurikulum_prodi: localKurikulumProdi.id,
               create_at: new Date(item.created_at),
               update_at: item.updated_at ? new Date(item.updated_at) : undefined,
               user_modified: username,
               is_paket: (item.is_paket === "1" ? "IYA" : "TIDAK") as IyaTidak,
               genap_ganjil: (Number(item.semester) % 2 === 0 ? "genap" : "ganjil") as GenapGanjil,
            }));

         if (payloadMatakuliahKurikulum.length > 0) {
            await syncMatakuliahKurikulumRepository(prisma, payloadMatakuliahKurikulum);
         }

         // Lanjut ke halaman berikutnya
         last_page++;

         writeCursor({
            lastIDKurikulumProdi,
            last_page,
         });

         continue;
      }

      // Halaman sudah habis, lanjut ke kurikulum berikutnya
      lastIDKurikulumProdi = localKurikulumProdi.id;
      last_page = 1;
      currentKurikulumProdi += 1;

      writeCursor({
         lastIDKurikulumProdi,
         last_page,
      });

      renderProgressBar(currentKurikulumProdi, totalKurikulumProdi);
   }

   // Reset cursor
   writeCursor({
      lastIDKurikulumProdi: "",
      last_page: 1,
   });

   renderProgressBar(totalKurikulumProdi, totalKurikulumProdi);
   process.stdout.write("\n");

   return true;
};

const isTransientError = (error: unknown): boolean => {
   const message = error instanceof Error ? error.message : String(error);
   return /429|5\d{2}|ECONNREFUSED|ETIMEDOUT|fetch failed|non-JSON response|invalid JSON/i.test(message);
};

export const startMatakuliahKurikulumProdiWorker = async (prisma: PrismaClient) => {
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
            console.log(`[Worker] Memproses sync (attempt ${retryCount + 1}, cursor: ${cursor?.lastIDKurikulumProdi ?? ""})...`);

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

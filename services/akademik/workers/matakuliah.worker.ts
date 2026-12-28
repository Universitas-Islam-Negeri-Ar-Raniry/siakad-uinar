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
   syncMatakuliahRepository,
} from "../modules/settings/sync/matakuliah/repository";
import { MatakuliahPayload } from "../../types/matakuliah";
import { Isada } from "../../types/isada";

const QUEUE_NAME = "sync-matakuliah";
const DLQ_NAME = "sync-matakuliah-dlq";
const MAX_RETRIES = 3;
const CURSOR_FILE_PATH = path.join(__dirname, "./cursor/matakuliah.json");

interface Cursor {
   lastKodeProgramStudi: string;
   lastTahunKurikulum: number;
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
   process.stdout.write(`\r${spinner} Sync Mata Kuliah: [${bar}] ${percent}% (${current}/${total})`);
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
   kode: string;
   nama: string;
   nama_en: string;
   kode_kelompok: string;
   kelompok: string;
   id_program_studi: string;
   program_studi: string;
   kode_jenis: string;
   jenis: string;
   sks: string;
   sks_tatap_muka: string;
   sks_praktikum: string;
   sks_simulasi: string;
   tujuan: string;
   deskripsi: string;
   pendekatan: string;
   evaluasi: string;
   kode_blok: string;
   is_deleted: string;
   created_at: string;
   updated_at: string;
}

const getDataDariSevima = async (id_program_studi: string, id_kurikulum: string, page: string): Promise<{ data: SevimaResponse[] }> => {
   console.log(page, id_program_studi, id_kurikulum);
   const response = await fetchSevimaWithRetry<{
      data: Array<{
         attributes: SevimaResponse;
      }>;
   }>({
      endpoint: `mata-kuliah`,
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

   let lastKodeProgramStudi = cursor?.lastKodeProgramStudi ?? "";
   let lastTahunKurikulum = cursor?.lastTahunKurikulum ?? 0;
   let last_page = cursor?.last_page ?? 0;

   const totalProgramStudi = await getTotalProgramStudiRepository(prisma);

   while (true) {
      const currentJob = await getJob(prisma, jobId);
      if (!currentJob || currentJob.status === "failed") {
         console.log(`\n[Worker] Job ${jobId} dibatalkan, menghentikan proses.`);
         return true;
      }

      const [localProgramStudi, localTahunKurikulum] = await Promise.all([
         getProgramStudiRepository(prisma, lastKodeProgramStudi),
         getTahunKurikulumRepository(prisma, lastTahunKurikulum),
      ]);

      // Semua program studi selesai diproses
      if (!localProgramStudi) {
         break;
      }

      if (!localTahunKurikulum) {
         // pindah ke program studi berikutnya
         lastKodeProgramStudi = localProgramStudi.kode;
         lastTahunKurikulum = 0;
         last_page = 1;

         writeCursor({
            lastKodeProgramStudi,
            lastTahunKurikulum,
            last_page,
         });

         renderProgressBar(await getTotalProgramStudiRepository(prisma, lastKodeProgramStudi), totalProgramStudi);

         continue;
      }

      const sevima = await getDataDariSevima(String(localProgramStudi.kode), String(localTahunKurikulum.tahun), String(last_page));

      const data = sevima.data ?? [];

      // masih ada data pada halaman ini
      if (data.length > 0) {
         const payloadMatakuliah: MatakuliahPayload[] = data.map((item) => ({
            kode: item.kode,
            nama: item.nama,
            sks_tatap_muka: Number(item.sks_tatap_muka) ?? 0,
            sks_praktek: Number(item.sks_praktikum) ?? 0,
            sks_praktek_lapangan: 0,
            sks_simulasi: Number(item.sks_simulasi) ?? 0,
            ada_sap: "TIDAK_ADA" as Isada,
            ada_silabus: "TIDAK_ADA" as Isada,
            ada_bahan_ajar: "TIDAK_ADA" as Isada,
            ada_acara_praktek: "TIDAK_ADA" as Isada,
            ada_diktat: "TIDAK_ADA" as Isada,
            id_tahun_kurikulum: localTahunKurikulum.id,
            sks: Number(item.sks),
            nama_en: item.nama_en,
            id_program_studi: localProgramStudi.id,
            create_at: new Date(item.created_at),
            update_at: item.updated_at ? new Date(item.updated_at) : undefined,
            user_modified: username,
         }));

         await syncMatakuliahRepository(prisma, payloadMatakuliah);

         // lanjut ke halaman berikutnya
         last_page++;

         writeCursor({
            lastKodeProgramStudi,
            lastTahunKurikulum,
            last_page,
         });

         continue;
      }

      // halaman habis, lanjut ke tahun kurikulum berikutnya
      lastTahunKurikulum = Number(localTahunKurikulum.tahun);
      last_page = 1;

      writeCursor({
         lastKodeProgramStudi,
         lastTahunKurikulum,
         last_page,
      });
   }

   writeCursor({
      lastKodeProgramStudi: "",
      lastTahunKurikulum: 0,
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

export const startMatakuliahWorker = async (prisma: PrismaClient) => {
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

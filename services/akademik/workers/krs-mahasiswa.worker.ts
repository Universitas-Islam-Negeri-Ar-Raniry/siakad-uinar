import fs from "fs";
import path from "path";
import { PrismaClient } from "../../../generated/prisma/client";
import { publishToQueue, startQueueConsumer } from "../helpers/rabbitmq.helper";
import { getJob, updateJob } from "../helpers/rabbit-job.helper";
import { fetchSevimaWithRetry } from "../helpers/sevima-sync.helper";
import {
   getDaftarStatusSemesterMahasiswaRepository,
   getKelasKuliahRepository,
   getTotalRiwayatPendidikanRepository,
   submitKRSDetailRepository,
   syncKRSRowRepository,
} from "../modules/settings/sync/krs-mahasiswa/repository";
import { DateHelper } from "../common/date";
import { StatusKrs } from "../../types/status_krs";
import { KrsDetailPayload } from "../../types/krs_detail";
import _ from "lodash";

const QUEUE_NAME = "sync-krs-mahasiswa";
const DLQ_NAME = "sync-krs-mahasiswa-dlq";
const MAX_RETRIES = 3;
const CURSOR_FILE_PATH = path.join(__dirname, "./cursor/krs-mahasiswa.json");

interface Cursor {
   lastId: string;
   processed?: number;
}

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

const SPINNER_FRAMES = ["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"];
let spinnerFrame = 0;

const renderProgressBar = (current: number, total: number): void => {
   const percent = total > 0 ? Math.max(0, Math.min(100, Math.round((current / total) * 100))) : 0;
   const width = 40;
   const filled = Math.round((percent / 100) * width);
   const bar = "█".repeat(filled) + "░".repeat(width - filled);
   const spinner = SPINNER_FRAMES[spinnerFrame % SPINNER_FRAMES.length];
   spinnerFrame++;
   process.stdout.write(`\r${spinner} Sync KRS Mahasiswa: [${bar}] ${percent}% (${current}/${total})`);
};

interface SevimaResponse {
   id_periode: string;
   is_krs_disetujui: string;
   id_kelas: number;
   created_at: string;
   updated_at: string;
}

const getDataDariSevima = async (nim: string, id_periode: string): Promise<{ data: SevimaResponse[] }> => {
   const response = await fetchSevimaWithRetry<{
      data: Array<{
         attributes: SevimaResponse;
      }>;
   }>({
      endpoint: `mahasiswa/${nim}/krs`,
      query: {
         "f-id_periode": id_periode,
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

   // Kursor lama (sebelum id status_semester jadi uuid) berisi angka: mulai ulang dari awal.
   const kursorValid = typeof cursor?.lastId === "string";
   let lastId = kursorValid ? (cursor?.lastId ?? "") : "";
   let processed = kursorValid ? (cursor?.processed ?? 0) : 0;

   const totalRiwayatPendidikan = await getTotalRiwayatPendidikanRepository(prisma);

   while (true) {
      const currentJob = await getJob(prisma, jobId);

      if (!currentJob || currentJob.status === "failed") {
         console.log(`\n[Worker] Job ${jobId} dibatalkan, menghentikan proses.`);

         return true;
      }

      const daftarStatusSemester = await getDaftarStatusSemesterMahasiswaRepository(prisma, lastId);

      if (daftarStatusSemester.length === 0) {
         break;
      }

      for (const statusSemester of daftarStatusSemester) {
         const riwayatPendidikan = statusSemester.riwayat_pendidikan;

         if (!riwayatPendidikan) {
            console.warn(`[Worker] Riwayat pendidikan tidak ditemukan untuk ID ${statusSemester.id}.`);

            lastId = statusSemester.id;
            processed += 1;

            writeCursor({ lastId, processed });

            continue;
         }

         const sevima = await getDataDariSevima(String(riwayatPendidikan.nim), String(statusSemester.id_semester));

         if (sevima.data.length > 0) {
            await prisma.$transaction(async (tx) => {
               const groupIDKelasSevima = [...new Set(sevima.data.map((item) => String(item.id_kelas)))];

               const daftarKelas = await getKelasKuliahRepository(tx as PrismaClient, groupIDKelasSevima);

               const mapIDKelas = _.keyBy(daftarKelas, "id_sevima");

               const krs = await syncKRSRowRepository(tx as PrismaClient, {
                  id_riwayat_pendidikan: riwayatPendidikan.id,
                  id_periode: Number(statusSemester.id_semester),
                  create_at: DateHelper.now(),
                  user_modified: username,
                  status: "DISETUJUI" as StatusKrs,
               });

               const payloadKRSDetail: KrsDetailPayload[] = [];

               for (const item of sevima.data) {
                  const kelasKuliah = mapIDKelas[item.id_kelas];

                  if (!kelasKuliah) {
                     console.warn(`[Worker] Kelas Sevima ${item.id_kelas} tidak ditemukan.`);

                     continue;
                  }

                  payloadKRSDetail.push({
                     id_krs: krs.id,
                     id_kelas_kuliah: kelasKuliah.id,
                     status: (item.is_krs_disetujui === "1" ? "DISETUJUI" : "DRAFT") as StatusKrs,
                     create_at: item.created_at ? new Date(item.created_at) : DateHelper.now(),
                     update_at: item.updated_at ? new Date(item.updated_at) : undefined,
                     user_modified: username,
                  });
               }

               if (payloadKRSDetail.length > 0) {
                  await submitKRSDetailRepository(tx as PrismaClient, payloadKRSDetail);
               }
            });
         }

         // Commit cursor setelah proses item berhasil
         lastId = statusSemester.id;
         processed += 1;

         writeCursor({
            lastId,
            processed,
         });

         renderProgressBar(processed, totalRiwayatPendidikan);
      }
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

export const startKRSMahasiswaWorker = async (prisma: PrismaClient) => {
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

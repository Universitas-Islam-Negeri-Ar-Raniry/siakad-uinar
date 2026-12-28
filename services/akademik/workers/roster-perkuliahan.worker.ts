import fs from "fs";
import path from "path";
import { PrismaClient, status_jadwal_kelas } from "../../../generated/prisma/client";
import { publishToQueue, startQueueConsumer } from "../helpers/rabbitmq.helper";
import { getJob, updateJob } from "../helpers/rabbit-job.helper";
import { fetchSevimaWithRetry } from "../helpers/sevima-sync.helper";
import {
   getKelasKuliahRepository,
   getOptionsRosterPerkuliahanRepository,
   submitRosterPerkuliahanRepository,
} from "../modules/settings/sync/roster-perkuliahan/repository";
import { KelasKuliahJadwalPayload } from "../../types/kelas_kuliah_jadwal";
import dayjs from "dayjs";
import { DateHelper } from "../common/date";
import { ID_JENIS_PERTEMUAN_KULIAH } from "../modules/data-pelengkap/perkuliahan/jenis-pertemuan/constants";

const QUEUE_NAME = "sync-roster-perkuliahan";
const DLQ_NAME = "sync-roster-perkuliahan-dlq";
const MAX_RETRIES = 3;
const CURSOR_FILE_PATH = path.join(__dirname, "./cursor/roster-perkuliahan.json");
const FETCH_CONCURRENCY = Number(process.env.ROSTER_FETCH_CONCURRENCY ?? 5);

interface Cursor {
   lastID: string;
   processed: number;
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
   const percent = Math.max(0, Math.min(100, Math.round((current / total) * 100)));
   const width = 40;
   const filled = Math.round((percent / 100) * width);
   const bar = "█".repeat(filled) + "░".repeat(width - filled);
   const spinner = SPINNER_FRAMES[spinnerFrame % SPINNER_FRAMES.length];
   spinnerFrame++;
   process.stdout.write(`\r${spinner} Sync Roster Perkuliahan: [${bar}] ${percent}%`);
};

interface SevimaResponse {
   jam_mulai: string;
   jam_selesai: string;
   id_ruang: string;
   id_periode: string;
   hari: string;
   created_at: string;
}

interface GetRosterSevimaParams {
   id_kelas?: string;
}

const getRosterSevima = async ({ id_kelas }: GetRosterSevimaParams): Promise<{ data: SevimaResponse[] }> => {
   const response = await fetchSevimaWithRetry<{
      data: Array<{
         attributes: SevimaResponse;
         id: string;
      }>;
   }>({
      endpoint: `kelas/${id_kelas}/jadwal`,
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

   // Kursor lama (sebelum id kelas_kuliah jadi uuid) berisi angka: mulai ulang dari awal.
   let lastID = typeof cursor?.lastID === "string" ? cursor.lastID : "";
   let processed = typeof cursor?.lastID === "string" ? (cursor.processed ?? 0) : 0;

   const { ruang_kuliah, slot_waktu, totalData } = await getOptionsRosterPerkuliahanRepository(prisma);

   const totalKelasKuliah = totalData ?? 0;
   const mapRuangKuliah = Object.fromEntries(ruang_kuliah.map((item) => [item.kode, item.id]));
   const mapSlotWaktu = Object.fromEntries(slot_waktu.map((item) => [item.waktu, item.id]));

   while (true) {
      const currentJob = await getJob(prisma, jobId);

      if (!currentJob || currentJob.status === "failed") {
         console.log(`\n[Worker] Job ${jobId} dibatalkan, menghentikan proses.`);
         return true;
      }

      const kelasKuliah = await getKelasKuliahRepository(prisma, lastID);

      if (!kelasKuliah) {
         break;
      }

      const sevima = await getRosterSevima({
         id_kelas: String(kelasKuliah?.id_sevima),
      });

      if (sevima.data.length > 0 && kelasKuliah?.kelas_kuliah_dosen_pengajar) {
         const dataKelas = sevima.data[0];

         const startDate = dayjs(kelasKuliah.tanggal_mulai);

         // Konversi id_hari (1-7) ke dayjs.day() (0-6)
         const targetDay = Number(dataKelas.hari) === 7 ? 0 : Number(dataKelas.hari);

         const currentDay = startDate.day();

         // Hitung selisih hari ke hari yang dituju
         const diffDays = (targetDay - currentDay + 7) % 7;

         const payloads: KelasKuliahJadwalPayload[] = [];

         Array.from({ length: 16 }, (_, index) => {
            payloads.push({
               id_jam_mulai: mapSlotWaktu[dataKelas.jam_mulai] || undefined,
               id_jam_selesai: mapSlotWaktu[dataKelas.jam_selesai] || undefined,
               id_ruang_kuliah: mapRuangKuliah[dataKelas.id_ruang] || undefined,
               create_at: DateHelper.now(),
               user_modified: username,
               id_kelas_kuliah: kelasKuliah.id,
               id_jenis_pertemuan: ID_JENIS_PERTEMUAN_KULIAH,
               sesi: index + 1,
               tanggal: new Date(startDate.add(diffDays, "day").add(index, "week").format("YYYY-MM-DD")),
               id_kelas_kuliah_dosen_pengajar: kelasKuliah.kelas_kuliah_dosen_pengajar?.id ?? undefined,
               status_jadwal: "TERJADWAL" as status_jadwal_kelas,
               id_periode: Number(dataKelas.id_periode),
            });
         });

         if (payloads.length) {
            await submitRosterPerkuliahanRepository(prisma, payloads);
         }
      }

      lastID = kelasKuliah.id;
      processed++;
      writeCursor({ lastID, processed });

      renderProgressBar(processed, totalKelasKuliah);
   }

   writeCursor({ lastID: "", processed: 0 });

   renderProgressBar(totalKelasKuliah, totalKelasKuliah);
   process.stdout.write("\n");

   return true;

   /* let batchStartId = cursor?.batchStartId ?? 0;

   const { ruang_kuliah, slot_waktu } = await getOptionsRosterPerkuliahanRepository(prisma);
   const totalKelasKuliah = await getTotalKelasKuliahRosterRepository(prisma);

   const mapRuangKuliah = Object.fromEntries(ruang_kuliah.map((item) => [item.kode, item.id]));
   const mapSlotWaktu = Object.fromEntries(slot_waktu.map((item) => [item.waktu, item.id]));

   while (true) {
      const kelasKuliah = await getKelasKuliahRosterPerkuliahanRepository(prisma, batchStartId);

      if (kelasKuliah.length === 0) {
         break;
      }

      const currentJob = await getJob(prisma, jobId);
      if (!currentJob || currentJob.status === "failed") {
         console.log(`[Worker] Job ${jobId} dibatalkan, menghentikan proses.`);
         return true;
      }

      const rosterResults = await mapWithConcurrency(kelasKuliah, FETCH_CONCURRENCY, async (kelas) => {
         const sevima = await getRosterSevima(String(kelas.id_sevima));

         return { kelas, sevima };
      });

      const payloads: KelasKuliahJadwalPayload[] = [];

      for (const { kelas, sevima } of rosterResults) {
         if (!sevima?.data?.length) {
            continue;
         }

         const dataKelas = sevima.data[0];

         const startDate = dayjs(kelas.tanggal_mulai);

         // Konversi id_hari (1-7) ke dayjs.day() (0-6)
         const targetDay = Number(dataKelas.hari) === 7 ? 0 : Number(dataKelas.hari);

         const currentDay = startDate.day();

         // Hitung selisih hari ke hari yang dituju
         const diffDays = (targetDay - currentDay + 7) % 7;

         Array.from({ length: 16 }, (_, index) => {
            payloads.push({
               id_jam_mulai: mapSlotWaktu[dataKelas.jam_mulai] || undefined,
               id_jam_selesai: mapSlotWaktu[dataKelas.jam_selesai] || undefined,
               id_ruang_kuliah: mapRuangKuliah[dataKelas.id_ruang] || undefined,
               create_at: DateHelper.now(),
               user_modified: username,
               id_kelas_kuliah: kelas.id,
               id_jenis_pertemuan: ID_JENIS_PERTEMUAN_KULIAH,
               sesi: index + 1,
               tanggal: new Date(startDate.add(diffDays, "day").add(index, "week").format("YYYY-MM-DD")),
               id_kelas_kuliah_dosen_pengajar: kelas.kelas_kuliah_dosen_pengajar?.[0]?.id ?? undefined,
               status_jadwal: "TERJADWAL" as status_jadwal_kelas,
               id_periode: Number(dataKelas.id_periode),
            });
         });
      }

      if (payloads.length > 0) {
         await syncRosterPerkuliahanRepository(prisma, payloads);
      }

      // Batch selesai
      batchStartId = kelasKuliah[kelasKuliah.length - 1].id;

      writeCursor({ batchStartId });

      renderProgressBar(batchStartId, totalKelasKuliah);
   }

   // Semua selesai
   renderProgressBar(totalKelasKuliah, totalKelasKuliah);
   process.stdout.write("\n");

   writeCursor({ batchStartId: 0 });

   return false; */
};

const isTransientError = (error: unknown): boolean => {
   const message = error instanceof Error ? error.message : String(error);
   return /429|5\d{2}|ECONNREFUSED|ETIMEDOUT|fetch failed|non-JSON response|invalid JSON/i.test(message);
};

export const startRosterPerkuliahanWorker = async (prisma: PrismaClient) => {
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

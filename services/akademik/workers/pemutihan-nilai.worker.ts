import fs from "fs";
import path from "path";
import { PrismaClient } from "../../../generated/prisma/client";
import { publishToQueue, startQueueConsumer } from "../helpers/rabbitmq.helper";
import { getJob, updateJob } from "../helpers/rabbit-job.helper";
import { getDaftarKRSDetailRepository, updatePemutihanNilaiRepository } from "../modules/perkuliahan/kelas/pemutihan-nilai/repository";
import { KrsDetailPayload } from "../../types/krs_detail";
import { LulusMatkul } from "../../types/lulus_matkul";
import { IyaTidak } from "../../types/iya_tidak";

const QUEUE_NAME = "sync-pemutihan-nilai";
const DLQ_NAME = "sync-pemutihan-nilai-dlq";
const MAX_RETRIES = 3;
const CURSOR_FILE_PATH = path.join(__dirname, "./cursor/pemutihan-nilai.json");

interface Cursor {
   lastId: number;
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

type PayloadResponse = {
   id: string;
   checked: boolean;
   tahun_kurikulum: {
      tahun: string;
      skala_nilai_kurikulum: {
         skala_nilai: {
            grade: string;
            nilai_atas: string;
            bobot: string;
         };
      }[];
   };
   periode: {
      nama: string;
   };
   matakuliah: {
      kode: string;
      nama: string;
      sks: string;
   };
   program_studi: {
      nama: string;
      tingkat_pend: {
         jenjang: string;
      };
   };
   nama: string;
   kelas_kuliah_dosen_pengajar: {
      nip_dosen_pengajar: string;
      nama_dosen_pengajar: string;
   }[];
   terisi: string;
};

const processMessage = async (prisma: PrismaClient, jobId: string, username: string | undefined): Promise<boolean> => {
   const currentJob = await getJob(prisma, jobId);

   const payloadData = (currentJob?.payload ?? []) as PayloadResponse[];

   const IDKelasKuliah = [
      ...new Set(
         payloadData
            .filter((item) => item.checked)
            .map((item) => String(item.id ?? ""))
            .filter((id) => id !== ""),
      ),
   ];

   const daftarKRSDetail = await getDaftarKRSDetailRepository(prisma, IDKelasKuliah);

   const payloadKRSDetail: KrsDetailPayload[] = [];

   for (const item of daftarKRSDetail) {
      const rowKelasKuliah = payloadData.find((payload) => String(payload.id) === item.id_kelas_kuliah);

      if (!rowKelasKuliah) {
         continue;
      }

      const { tahun_kurikulum, matakuliah } = rowKelasKuliah;

      if (!tahun_kurikulum || !matakuliah) {
         continue;
      }

      const skalaNilaiKurikulum = tahun_kurikulum.skala_nilai_kurikulum?.[0];

      if (!skalaNilaiKurikulum?.skala_nilai) {
         continue;
      }

      const { skala_nilai: skalaNilai } = skalaNilaiKurikulum;

      const bobot = Number(skalaNilai.bobot);
      const sks = Number(matakuliah.sks);
      const nilaiAtas = Number(skalaNilai.nilai_atas);

      payloadKRSDetail.push({
         id_krs: item.id_krs,
         id_kelas_kuliah: item.id_kelas_kuliah,
         status: "DISETUJUI",
         nilai_angka: nilaiAtas,
         nilai_huruf: skalaNilai.grade,
         is_lulus: "LULUS" as LulusMatkul,
         nilai_indeks: bobot,
         nilai_bobot: sks * bobot,
         transkrip: "IYA" as IyaTidak,
         is_nilai_pemutihan: "IYA" as IyaTidak,
      });
   }

   if (payloadKRSDetail.length > 0) {
      await updatePemutihanNilaiRepository(prisma, payloadKRSDetail);
   }

   return true;
};

const isTransientError = (error: unknown): boolean => {
   const message = error instanceof Error ? error.message : String(error);
   return /429|5\d{2}|ECONNREFUSED|ETIMEDOUT|fetch failed|non-JSON response|invalid JSON/i.test(message);
};

export const startPemutihanNilaiWorker = async (prisma: PrismaClient) => {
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

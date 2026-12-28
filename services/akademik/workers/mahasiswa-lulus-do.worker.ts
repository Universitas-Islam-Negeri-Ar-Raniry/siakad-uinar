import fs from "fs";
import path from "path";
import { PrismaClient } from "../../../generated/prisma/client";
import { publishToQueue, startQueueConsumer } from "../helpers/rabbitmq.helper";
import { getJob, updateJob } from "../helpers/rabbit-job.helper";
import { feederRequest } from "../helpers/feeder.helper";
import { parseFeederDate } from "../helpers/feeder-date";
import { getRiwayatPendidikanRepository, syncLulusDORepository } from "../modules/settings/sync/mahasiswa-lulus-do/repository";
import { LulusDoPayload } from "../../types/lulus_do";

const QUEUE_NAME = "sync-mahasiswa-lulus-do";
const DLQ_NAME = "sync-mahasiswa-lulus-do-dlq";
const MAX_RETRIES = 3;
const CURSOR_FILE_PATH = path.join(__dirname, "./cursor/mahasiswa-lulus-do.json");

interface Cursor {
   lastId: string;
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

const getFeederMahasiswaLulusDO = async (id_registrasi_mahasiswa: string) => {
   return await feederRequest<Record<string, string>[]>({
      act: "GetListMahasiswaLulusDO",
      pagination: { limit: 500, offset: 0 },
      filter: `id_registrasi_mahasiswa in (${id_registrasi_mahasiswa})`,
   });
};

const getRiwayatPendidikan = async (prisma: PrismaClient, lastId?: string) => {
   return await getRiwayatPendidikanRepository(prisma, lastId);
};

const processMessage = async (prisma: PrismaClient, jobId: string, username: string | undefined): Promise<boolean> => {
   const cursor = readCursor();
   // Kursor lama (sebelum id riwayat_pendidikan jadi uuid) berisi angka: mulai ulang dari awal.
   let lastId = typeof cursor?.lastId === "string" ? cursor.lastId : "";

   while (true) {
      const riwayatPendidikan = await getRiwayatPendidikan(prisma, lastId);

      if (riwayatPendidikan.length === 0) {
         break;
      }

      const currentJob = await getJob(prisma, jobId);
      if (!currentJob || currentJob.status === "failed") {
         console.log(`\n[Worker] Job ${jobId} dibatalkan, menghentikan proses.`);
         return true;
      }

      const groupIDRegistrasi: Record<string, string> = Object.fromEntries(
         riwayatPendidikan.map((item) => [item.id_registrasi_mahasiswa, item.id]),
      );

      const mapIDRegistrasi = riwayatPendidikan.map((item) => item.id_registrasi_mahasiswa);

      const daftarMahasiswaLulusDO = await getFeederMahasiswaLulusDO(mapIDRegistrasi.map((id) => `'${id}'`).join(","));

      const payloadMahasiswaLulusDO: LulusDoPayload[] = [];

      for (const item of daftarMahasiswaLulusDO) {
         const idRiwayatPendidikan = groupIDRegistrasi[item?.id_registrasi_mahasiswa];
         if (!idRiwayatPendidikan) continue;

         payloadMahasiswaLulusDO.push({
            id_riwayat_pendidikan: idRiwayatPendidikan,
            id_jenis_keluar: item.id_jenis_keluar,
            tanggal_keluar: parseFeederDate(item.tanggal_keluar) ?? new Date(),
            id_periode_keluar: Number(item.id_periode_keluar),
            keterangan: item.keterangan,
            nomor_sk_yudisium: item.sk_yudisium,
            tanggal_sk_yudisium: parseFeederDate(item.tgl_sk_yudisium) ?? undefined,
            ipk: Number(item.ipk),
            nomor_ijazah: item.no_seri_ijazah,
            jalur_skripsi: item.jalur_skripsi,
            judul_skripsi: item.judul_skripsi,
            bulan_awal_bimbingan: parseFeederDate(item.bln_awal_bimbingan) ?? undefined,
            bulan_akhir_bimbingan: parseFeederDate(item.bln_akhir_bimbingan) ?? undefined,
            user_modified: username,
         });
      }

      if (payloadMahasiswaLulusDO.length > 0) {
         await syncLulusDORepository(prisma, payloadMahasiswaLulusDO);
      }

      lastId = riwayatPendidikan.at(-1)?.id ?? "";
      writeCursor({ lastId });
   }

   // Reset cursor setelah seluruh batch selesai
   writeCursor({ lastId: "" });

   return true;
};

const isTransientError = (error: unknown): boolean => {
   const message = error instanceof Error ? error.message : String(error);
   return /429|5\d{2}|ECONNREFUSED|ETIMEDOUT|fetch failed|non-JSON response|invalid JSON/i.test(message);
};

export const startMahasiswaLulusDOWorker = async (prisma: PrismaClient) => {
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

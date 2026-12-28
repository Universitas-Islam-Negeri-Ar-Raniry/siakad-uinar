import fs from "fs";
import path from "path";
import { PrismaClient } from "../../../generated/prisma/client";
import { fetchSevimaWithRetry } from "../helpers/sevima-sync.helper";
import { publishToQueue, startQueueConsumer } from "../helpers/rabbitmq.helper";
import { getJob, updateJob } from "../helpers/rabbit-job.helper";
import { KelasKuliahPayload } from "../../types/kelas_kuliah";
import {
   getBatchMatakuliahKurikulumRepository,
   getDaftarProdiSebaranRepository,
   getTotalMatakuliahKurikulumRepository,
   submitDosenPengajarRepository,
   submitKelasKuliahRepository,
   submitSebaranKelasRepository,
} from "../modules/settings/sync/kelas-kuliah/repository";
import { IyaTidak } from "../../types/iya_tidak";
import { DateHelper } from "../common/date";
import { KelasKuliahDosenPengajarPayload } from "../../types/kelas_kuliah_dosen_pengajar";
import { StatusDosenPengajar } from "../../types/status_dosen_pengajar";
import { SebaranKelasPayload } from "../../types/sebaran_kelas";
import { mapWithConcurrency } from "./common";
import { ID_METODE_PEMBELAJARAN_DOSEN_TUNGGAL } from "../modules/perkuliahan/kelas/kelas-kuliah/constants";
import { ID_SISTEM_KULIAH_REGULER } from "../modules/data-pelengkap/perguruan-tinggi/sistem-kuliah/constants";

const QUEUE_NAME = "sync-kelas-kuliah";
const DLQ_NAME = "sync-kelas-kuliah-dlq";
const MAX_RETRIES = 3;
const CURSOR_FILE_PATH = path.join(__dirname, "./cursor/kelas-kuliah.json");
const BATCH_SIZE = Number(process.env.KELAS_KULIAH_BATCH_SIZE ?? 25);
const FETCH_CONCURRENCY = Number(process.env.KELAS_KULIAH_FETCH_CONCURRENCY ?? 5);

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
   const percent = total > 0 ? Math.max(0, Math.min(100, Math.round((current / total) * 100))) : 0;
   const width = 50;
   const filled = Math.round((percent / 100) * width);
   const bar = "█".repeat(filled) + "░".repeat(width - filled);
   const spinner = SPINNER_FRAMES[spinnerFrame % SPINNER_FRAMES.length];
   spinnerFrame++;
   process.stdout.write(`\r${spinner} Sync Kelas Kuliah: [${bar}] ${percent}% (${current}/${total})`);
};

interface SevimaResponse {
   nama_kelas: string;
   id_periode: string;
   daya_tampung: string;
   tanggal_mulai: string;
   tanggal_selesai: string;
   is_mbkm: string;
   id: string;
   relation: {
      "dosen-pengajar": {
         nip: string;
         nama: string;
      }[];
      peserta: {
         id_program_studi: string;
      }[];
   };
}

const getKelasKuliahSevima = async (
   id_program_studi: string,
   id_kurikulum: string,
   kode_mata_kuliah: string,
): Promise<{ data: SevimaResponse[] }> => {
   const response = await fetchSevimaWithRetry<{
      data: Array<{
         attributes: SevimaResponse;
         id: string;
      }>;
   }>({
      endpoint: `kelas`,
      query: {
         "f-id_program_studi": id_program_studi,
         "f-id_kurikulum": id_kurikulum,
         "f-kode_mata_kuliah": kode_mata_kuliah,
      },
   });

   return {
      data:
         response?.data?.map((item) => ({
            ...item.attributes,
            id: item.id,
         })) ?? [],
   };
};

const processMessage = async (prisma: PrismaClient, jobId: string, username: string | undefined): Promise<boolean> => {
   const cursor = readCursor();

   // Kursor lama (sebelum id matakuliah_kurikulum jadi uuid) berisi angka: mulai ulang dari awal.
   let lastID = typeof cursor?.lastID === "string" ? cursor.lastID : "";
   let processed = typeof cursor?.lastID === "string" ? (cursor.processed ?? 0) : 0;

   const [totalMatakuliahKurikulum, daftarProdi] = await Promise.all([
      getTotalMatakuliahKurikulumRepository(prisma),
      getDaftarProdiSebaranRepository(prisma),
   ]);

   const IDProgramStudi = Object.fromEntries(daftarProdi.map((item) => [item.kode, item.id]));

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

      const sevimaResults = await mapWithConcurrency(batch, FETCH_CONCURRENCY, async (matkul) => {
         const sevima = await getKelasKuliahSevima(
            matkul.program_studi.kode,
            String(matkul.kurikulum_prodi.tahun_kurikulum.tahun),
            matkul.matakuliah.kode,
         );

         return { matkul, sevima };
      });

      const payloadKelasKuliah: KelasKuliahPayload[] = [];
      const payloadDosenPengajar: KelasKuliahDosenPengajarPayload[] = [];
      const payloadSebaranKelas: SebaranKelasPayload[] = [];
      const mapDosenSevima: Record<string, { nip: string; nama: string }[]> = {};
      const sevimaInfoById = new Map<string, { idProgramStudi: string; uniqueProgramStudi: string[] }>();

      for (const { matkul, sevima } of sevimaResults) {
         if (sevima.data.length === 0) {
            continue;
         }

         const uniqueProgramStudi = [...new Set(sevima.data.flatMap((item) => item.relation.peserta.map((ps) => ps.id_program_studi)))];

         for (const item of sevima.data) {
            mapDosenSevima[item.id] = item.relation["dosen-pengajar"];
            sevimaInfoById.set(item.id, {
               idProgramStudi: matkul.id_program_studi,
               uniqueProgramStudi,
            });

            payloadKelasKuliah.push({
               id_program_studi: matkul.id_program_studi,
               id_matakuliah: matkul.id_matakuliah,
               id_periode: Number(item.id_periode),
               id_tahun_kurikulum: matkul.kurikulum_prodi.id_tahun_kurikulum,
               nama: item.nama_kelas,
               id_sistem_kuliah: ID_SISTEM_KULIAH_REGULER,
               kapasitas: Number(item.daya_tampung),
               tanggal_mulai: item.tanggal_mulai ? new Date(item.tanggal_mulai) : undefined,
               tanggal_selesai: item.tanggal_selesai ? new Date(item.tanggal_selesai) : undefined,
               jumlah_pertemuan: 16,
               id_lingkup_kelas: 1,
               id_mode_kelas: "M",
               is_mbkm: (item.is_mbkm === "1" ? "IYA" : "TIDAK") as IyaTidak,
               create_at: DateHelper.now(),
               user_modified: username,
               id_kurikulum_prodi: matkul.kurikulum_prodi.id,
               terisi: 0,
               id_sevima: String(item.id),
            });
         }
      }

      if (payloadKelasKuliah.length > 0) {
         await prisma.$transaction(async (tx) => {
            const kelasKuliah = (await submitKelasKuliahRepository(tx as PrismaClient, payloadKelasKuliah)) ?? [];

            for (const kelas of kelasKuliah) {
               if (!kelas.id_sevima) {
                  continue;
               }

               const dosenPengajar = mapDosenSevima[kelas.id_sevima];

               dosenPengajar?.forEach((dosen) => {
                  payloadDosenPengajar.push({
                     id_kelas_kuliah: kelas.id,
                     id_metode_pembelajaran: ID_METODE_PEMBELAJARAN_DOSEN_TUNGGAL,
                     nip_dosen_pengajar: dosen.nip,
                     nama_dosen_pengajar: dosen.nama,
                     create_at: DateHelper.now(),
                     user_modified: username,
                     status: "UTAMA" as StatusDosenPengajar,
                  });
               });
            }

            if (payloadDosenPengajar.length > 0) {
               await submitDosenPengajarRepository(tx as PrismaClient, payloadDosenPengajar);
            }

            for (const kelas of kelasKuliah) {
               if (!kelas.id_sevima) {
                  continue;
               }

               const info = sevimaInfoById.get(kelas.id_sevima);

               if (!info) {
                  continue;
               }

               for (const id of info.uniqueProgramStudi) {
                  payloadSebaranKelas.push({
                     id_kelas_kuliah: kelas.id,
                     id_program_studi: IDProgramStudi[id],
                     create_at: DateHelper.now(),
                     user_modified: username,
                  });
               }

               payloadSebaranKelas.push({
                  id_kelas_kuliah: kelas.id,
                  id_program_studi: info.idProgramStudi,
                  create_at: DateHelper.now(),
                  user_modified: username,
               });
            }

            if (payloadSebaranKelas.length > 0) {
               await submitSebaranKelasRepository(tx as PrismaClient, payloadSebaranKelas);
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

export const startKelasKuliahWorker = async (prisma: PrismaClient) => {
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

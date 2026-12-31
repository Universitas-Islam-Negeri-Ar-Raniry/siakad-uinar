/* eslint-disable unicorn/prefer-top-level-await */

import "dotenv/config";
import Fastify from "fastify";
import prismaPlugin from "../../prisma/prisma";
import { startBersihkanLogAksesWorker } from "./workers/bersihkan-log-akses.worker";
import { startSinkronBiodataWorker } from "./workers/sinkron-biodata.worker";
import { startSinkronJadwalKuliahWorker } from "./workers/sinkron-jadwal-kuliah.worker";
import { startSinkronKelasKuliahWorker } from "./workers/sinkron-kelas-kuliah.worker";
import { startSinkronKelulusanWorker } from "./workers/sinkron-kelulusan.worker";
import { startSinkronKrsMahasiswaWorker } from "./workers/sinkron-krs-mahasiswa.worker";
import { startSinkronKurikulumMahasiswaWorker } from "./workers/sinkron-kurikulum-mahasiswa.worker";
import { startSinkronKurikulumProdiWorker } from "./workers/sinkron-kurikulum-prodi.worker";
import { startSinkronMataKuliahKurikulumWorker } from "./workers/sinkron-mata-kuliah-kurikulum.worker";
import { startSinkronMataKuliahWorker } from "./workers/sinkron-mata-kuliah.worker";
import { startSinkronNilaiMahasiswaWorker } from "./workers/sinkron-nilai-mahasiswa.worker";
import { startSinkronProdiLuarWorker } from "./workers/sinkron-prodi-luar.worker";
import { startSinkronReferensiWorker } from "./workers/sinkron-referensi.worker";
import { startSinkronRiwayatPendidikanWorker } from "./workers/sinkron-riwayat-pendidikan.worker";
import { startSinkronSekolahWorker } from "./workers/sinkron-sekolah.worker";
import { startSinkronStatusSemesterWorker } from "./workers/sinkron-status-semester.worker";
import { startSinkronTugasAkhirWorker } from "./workers/sinkron-tugas-akhir.worker";
import { startSinkronUniversitasLuarWorker } from "./workers/sinkron-universitas-luar.worker";

/**
 * Worker administrasi: memproses job sinkronisasi dari RabbitMQ di proses terpisah dari API,
 * sehingga download panjang tidak ikut berhenti saat API restart.
 */

const isProduction = process.env.NODE_ENV === "production";

const fastify = Fastify({
   logger: {
      level: "info",
      ...(isProduction
         ? {}
         : {
              transport: {
                 target: "pino-pretty",
                 options: {
                    translateTime: "HH:MM:ss Z",
                    ignore: "pid,hostname",
                 },
              },
           }),
   },
});

async function main() {
   await fastify.register(prismaPlugin);

   fastify.get("/health", async () => ({
      status: "ok",
      timestamp: new Date().toISOString(),
   }));

   const port = Number.parseInt(process.env.WORKER_ADMINISTRASI_PORT || "3002", 10);
   const host = process.env.WORKER_HOST || "0.0.0.0";

   await fastify.listen({ port, host });
   fastify.log.info(`Worker administrasi running at http://${host}:${port}`);

   const workers = [
      startSinkronSekolahWorker,
      startSinkronBiodataWorker,
      startSinkronRiwayatPendidikanWorker,
      startSinkronKurikulumProdiWorker,
      startSinkronMataKuliahWorker,
      startSinkronMataKuliahKurikulumWorker,
      startSinkronKurikulumMahasiswaWorker,
      startSinkronKelasKuliahWorker,
      startSinkronJadwalKuliahWorker,
      startSinkronKrsMahasiswaWorker,
      startSinkronNilaiMahasiswaWorker,
      startSinkronStatusSemesterWorker,
      startSinkronTugasAkhirWorker,
      startSinkronKelulusanWorker,
      startSinkronUniversitasLuarWorker,
      startSinkronProdiLuarWorker,
      startSinkronReferensiWorker,
      startBersihkanLogAksesWorker,
   ];

   for (const startWorker of workers) {
      startWorker(fastify.prisma, fastify.log).catch((err: unknown) => {
         fastify.log.error(err, "[Worker] Gagal memulai worker");
      });
   }
}

main().catch((err: unknown) => {
   fastify.log.error(err);
   process.exit(1);
});

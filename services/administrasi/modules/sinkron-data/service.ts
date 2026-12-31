import { FastifyReply, FastifyRequest } from "fastify";
import { publishToQueue } from "../../helpers/rabbitmq.helper";
import { createEmptyJob, type SyncJob, type SyncState } from "./sync-state";

/**
 * Proses download dijalankan worker RabbitMQ (services/administrasi/worker.ts).
 * API hanya mengantrekan job, mengirim permintaan pause/cancel, dan membaca status dari Redis.
 */
export const createSyncService = (state: SyncState, label: string) => {
   const enqueue = async (job: SyncJob, reply: FastifyReply, successMessage: string) => {
      await state.clearControl();
      job.status = "queued";
      job.message = "Menunggu worker";
      job.finished_at = null;
      await state.writeJob(job);

      try {
         await publishToQueue(state.queue, { type: state.nama });
      } catch (error) {
         job.status = "failed";
         job.message = "Gagal mengirim job ke antrean RabbitMQ";
         job.finished_at = new Date().toISOString();
         await state.writeJob(job);
         reply.log.error({ error: (error as Error).message }, `sinkron ${label}: gagal publish ke RabbitMQ`);
         return reply.code(500).send({ success: false, message: job.message });
      }

      return reply.send({ success: true, message: successMessage });
   };

   const start = async (request: FastifyRequest, reply: FastifyReply) => {
      const current = await state.readJob();

      if (current.status === "queued" || current.status === "processing" || current.status === "paused") {
         return reply.code(409).send({ success: false, message: `Sinkronisasi ${label} sedang berjalan atau dijeda` });
      }

      await state.clearDonePages();
      const job: SyncJob = {
         ...createEmptyJob(),
         started_by: request.user?.preferred_username ?? null,
         started_at: new Date().toISOString(),
      };

      return await enqueue(job, reply, `Sinkronisasi ${label} masuk antrean`);
   };

   const pause = async (reply: FastifyReply) => {
      const job = await state.readJob();

      if (job.status !== "queued" && job.status !== "processing") {
         return reply.code(400).send({ success: false, message: `Tidak ada sinkronisasi ${label} yang sedang berjalan` });
      }

      await state.setControl("pause");

      return reply.send({ success: true, message: "Permintaan jeda dikirim ke worker" });
   };

   /** Job gagal juga bisa dilanjutkan, supaya halaman yang sudah tersimpan tidak diunduh ulang. */
   const resume = async (reply: FastifyReply) => {
      const job = await state.readJob();

      if (job.status !== "paused" && job.status !== "failed") {
         return reply.code(400).send({ success: false, message: `Sinkronisasi ${label} tidak dalam keadaan dijeda atau gagal` });
      }

      return await enqueue(job, reply, `Sinkronisasi ${label} dilanjutkan`);
   };

   const readStatus = async () => await state.readJob();

   const getStatus = async (reply: FastifyReply) => reply.send({ success: true, data: await readStatus() });

   const cancel = async (reply: FastifyReply) => {
      const job = await state.readJob();

      if (job.status === "paused") {
         job.status = "cancelled";
         job.message = "Sinkronisasi dibatalkan";
         job.finished_at = new Date().toISOString();
         await state.writeJob(job);
         return reply.send({ success: true, message: `Sinkronisasi ${label} dibatalkan` });
      }

      if (job.status !== "queued" && job.status !== "processing") {
         return reply.code(400).send({ success: false, message: `Tidak ada sinkronisasi ${label} yang sedang berjalan` });
      }

      await state.setControl("cancel");

      return reply.send({ success: true, message: "Permintaan batal dikirim ke worker" });
   };

   return { start, pause, resume, readStatus, getStatus, cancel };
};

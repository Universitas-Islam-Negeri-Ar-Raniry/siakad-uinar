import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { publishToQueue } from "../../../../helpers/rabbitmq.helper";
import { cancelJob, createJob, getActiveJobByType, getJob } from "../../../../helpers/rabbit-job.helper";

const QUEUE_NAME = "sync-matakuliah-kurikulum-prasyarat";

export const settingsSyncMatakuliahPrasyaratKurikulumController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;

   fastify.get(
      "/active",
      {
         schema: {
            tags: ["Settings"],
         },
      },
      async (_request, reply) => {
         const job = await getActiveJobByType(prisma, "matakuliah-kurikulum-prasyarat");

         if (!job) {
            return reply.send({ success: true, data: null });
         }

         return reply.send({
            success: true,
            data: {
               jobId: job.id,
               status: job.status,
               createdAt: job.created_at,
               startedAt: job.started_at,
            },
         });
      },
   );

   fastify.post(
      "",
      {
         schema: {
            tags: ["Settings"],
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => {
         const username = request.user?.preferred_username;

         const existingJob = await prisma.sync_job.findFirst({
            where: {
               type: "matakuliah-kurikulum-prasyarat",
               status: { in: ["queued", "processing"] },
            },
            orderBy: { created_at: "desc" },
         });

         if (existingJob) {
            return reply.status(409).send({
               success: false,
               message: "Sync sedang berjalan.",
               data: {
                  jobId: existingJob.id,
                  status: existingJob.status,
               },
            });
         }

         const job = await createJob(prisma, "matakuliah-kurikulum-prasyarat", username);

         const published = await publishToQueue(QUEUE_NAME, {
            jobId: job.id,
            id: (request.query as { id: string }).id,
            username,
         });

         if (!published) {
            return reply.status(500).send({
               success: false,
               message: "Gagal mengirim job ke queue.",
            });
         }

         return reply.status(202).send({
            success: true,
            message: "Sync telah masuk ke queue.",
            data: {
               jobId: job.id,
               status: job.status,
            },
         });
      },
   );

   fastify.post<{
      Params: { jobId: string };
   }>(
      "/:jobId/cancel",
      {
         schema: {
            tags: ["Settings"],
            params: {
               type: "object",
               required: ["jobId"],
               properties: {
                  jobId: { type: "string" },
               },
            },
         },
      },
      async (request, reply) => {
         const { jobId } = request.params;

         const job = await cancelJob(prisma, jobId);

         if (!job) {
            return reply.status(404).send({
               success: false,
               message: "Job tidak ditemukan atau sudah selesai.",
            });
         }

         return reply.send({
            success: true,
            message: "Job dibatalkan.",
            data: {
               jobId: job.id,
               status: job.status,
            },
         });
      },
   );

   fastify.get<{
      Params: { jobId: string };
   }>(
      "/:jobId/status",
      {
         schema: {
            tags: ["Settings"],
            params: {
               type: "object",
               required: ["jobId"],
               properties: {
                  jobId: { type: "string" },
               },
            },
         },
      },
      async (request, reply) => {
         const { jobId } = request.params;

         const job = await getJob(prisma, jobId);

         if (!job) {
            return reply.status(404).send({
               success: false,
               message: "Job not found",
            });
         }

         return reply.send({
            success: true,
            data: {
               jobId: job.id,
               status: job.status,
               error: job.error,
               createdAt: job.created_at,
               startedAt: job.started_at,
               completedAt: job.completed_at,
            },
         });
      },
   );
};

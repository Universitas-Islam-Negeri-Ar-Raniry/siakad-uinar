import { FastifyReply, FastifyRequest } from "fastify";
import { Prisma, PrismaClient } from "../../../../../../generated/prisma/client";
import { querystring } from "../../../../common/querystring";
import { getAllRepository, getExistingJobRepository, getOptionsRepository } from "./repository";
import { sanitizeString } from "../../../../common/helper";
import { remember } from "../../../../helpers/redis/cache";
import { buildCacheKey } from "../../../../helpers/redis/cache-key";
import { KelasKuliah } from "../../../../../types/kelas_kuliah";
import { createJob } from "../../../../helpers/rabbit-job.helper";
import { publishToQueue } from "../../../../helpers/rabbitmq.helper";

const QUEUE_NAME = "sync-pemutihan-nilai";

export const getAllService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as Omit<querystring, "id_program_studi"> & {
      id_tahun_kurikulum: string;
      id_program_studi: string;
      id_periode: number;
   };

   const filter = {
      ...query,
      take: Number(query.limit),
      skip: Number(query.page) * Number(query.limit),
      search: sanitizeString(query.search) ?? "",
      id_program_studi: sanitizeString(query.id_program_studi) ?? "",
   };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getAllRepository(prisma, filter),
   });

   return reply.send({
      success: true,
      ...data,
   });
};

export const getOptionsService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getOptionsRepository(prisma),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const submitPemutihanNilaiService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const username = request.user?.preferred_username;
   const body = request.body as {
      kelas_kuliah: KelasKuliah[];
   };

   const existingJob = await getExistingJobRepository(prisma);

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

   const job = await createJob(prisma, "pemutihan-nilai", username, body.kelas_kuliah as unknown as Prisma.InputJsonValue);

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
};

import { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { paginationQuerySchema, responseDataTable, responseSuccess } from "../../../../common/schema";
import { getAllService, getOptionsService, submitPemutihanNilaiService } from "./service";
import { getActiveJobByType } from "../../../../helpers/rabbit-job.helper";

const QUEUE_NAME = "sync-pemutihan-nilai";

export const perkuliahanKelasPemutihanNilaiController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;

   fastify.get(
      "",
      {
         schema: {
            tags: ["Perkuliahan"],
            querystring: {
               allOf: [
                  paginationQuerySchema,
                  {
                     type: "object",
                     properties: {
                        id_tahun_kurikulum: { type: "string", format: "uuid" },
                        id_program_studi: {
                           anyOf: [{ type: "null" }, { type: "string", maxLength: 0 }, { type: "string", format: "uuid" }],
                        },
                        id_periode: { type: "number" },
                     },
                  },
               ],
            },
            response: {
               200: responseDataTable,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getAllService(prisma, request, reply),
   );

   fastify.get(
      "/options",
      {
         schema: {
            tags: ["Perkuliahan"],
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getOptionsService(prisma, request, reply),
   );

   fastify.post(
      "",
      {
         schema: {
            tags: ["Perkuliahan"],
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await submitPemutihanNilaiService(prisma, request, reply),
   );

   fastify.get(
      "/active-sync",
      {
         schema: {
            tags: ["Perkuliahan"],
         },
      },
      async (_request, reply) => {
         const job = await getActiveJobByType(prisma, "pemutihan-nilai");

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
};

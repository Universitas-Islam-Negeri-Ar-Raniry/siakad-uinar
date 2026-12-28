import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { responseDataTable, responseSuccess } from "../../../common/schema";
import { aktivitasQuerySchema, id_aktivitas_mbkm, payloadDaftarAktivitas } from "./schema";
import { createService, getAllService, getDetailService, getFormOptionsService } from "./service";

export const kampusMerdekaAktivitasController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;

   fastify.get(
      "",
      {
         schema: {
            tags: ["Kampus Merdeka"],
            querystring: aktivitasQuerySchema,
            response: {
               200: responseDataTable,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getAllService(prisma, request, reply),
   );

   fastify.post(
      "",
      {
         schema: {
            tags: ["Kampus Merdeka"],
            body: payloadDaftarAktivitas,
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await createService(prisma, request, reply),
   );

   fastify.get(
      "/form-options",
      {
         schema: {
            tags: ["Kampus Merdeka"],
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getFormOptionsService(prisma, request, reply),
   );

   fastify.get(
      "/:id_aktivitas_mbkm",
      {
         schema: {
            tags: ["Kampus Merdeka"],
            params: id_aktivitas_mbkm,
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getDetailService(prisma, request, reply),
   );
};

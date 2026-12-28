import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { responseDataTable, responseSubmitSuccess, responseSuccess } from "../../../../common/schema";
import { id_jalur_pendaftaran, payloadJalurPendaftaran, queryJalurPendaftaran } from "./schema";
import { createService, deleteService, getAllService, getDetailService, getFormOptionsService, updateService } from "./service";

export const referensiPendaftarJalurPendaftaranController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;

   fastify.get(
      "",
      {
         schema: {
            tags: ["Referensi"],
            querystring: queryJalurPendaftaran,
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
            tags: ["Referensi"],
            body: payloadJalurPendaftaran,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await createService(prisma, request, reply),
   );

   fastify.put(
      "/:id_jalur_pendaftaran",
      {
         schema: {
            tags: ["Referensi"],
            params: id_jalur_pendaftaran,
            body: payloadJalurPendaftaran,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await updateService(prisma, request, reply),
   );

   fastify.delete(
      "/:id_jalur_pendaftaran",
      {
         schema: {
            tags: ["Referensi"],
            params: id_jalur_pendaftaran,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await deleteService(prisma, request, reply),
   );

   fastify.get(
      "/:id_jalur_pendaftaran",
      {
         schema: {
            tags: ["Referensi"],
            params: id_jalur_pendaftaran,
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getDetailService(prisma, request, reply),
   );

   fastify.get(
      "/form-options",
      {
         schema: {
            tags: ["Referensi"],
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getFormOptionsService(prisma, request, reply),
   );
};

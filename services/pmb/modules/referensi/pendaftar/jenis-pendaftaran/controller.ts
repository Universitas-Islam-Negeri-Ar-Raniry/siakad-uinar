import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { paginationQuerySchema, responseDataTable, responseSubmitSuccess, responseSuccess } from "../../../../common/schema";
import { id_jenis_pendaftaran, payloadJenisPendaftaran } from "./schema";
import { createService, deleteService, getAllService, getDetailService, updateService } from "./service";

export const referensiPendaftarJenisPendaftaranController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;

   fastify.get(
      "",
      {
         schema: {
            tags: ["Referensi"],
            querystring: paginationQuerySchema,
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
            body: payloadJenisPendaftaran,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await createService(prisma, request, reply),
   );

   fastify.put(
      "/:id_jenis_pendaftaran",
      {
         schema: {
            tags: ["Referensi"],
            params: id_jenis_pendaftaran,
            body: payloadJenisPendaftaran,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await updateService(prisma, request, reply),
   );

   fastify.delete(
      "/:id_jenis_pendaftaran",
      {
         schema: {
            tags: ["Referensi"],
            params: id_jenis_pendaftaran,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await deleteService(prisma, request, reply),
   );

   fastify.get(
      "/:id_jenis_pendaftaran",
      {
         schema: {
            tags: ["Referensi"],
            params: id_jenis_pendaftaran,
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getDetailService(prisma, request, reply),
   );
};

import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { paginationQuerySchema, responseDataTable, responseSubmitSuccess, responseSuccess } from "../../../../common/schema";
import { id_ukuran_mitra, payloadUkuranMitra } from "./schema";
import { createService, deleteService, getAllService, getDetailService, updateService } from "./service";

export const dataPelengkapMitraUkuranMitraController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;

   fastify.get(
      "",
      {
         schema: {
            tags: ["Data Pelengkap"],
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
            tags: ["Data Pelengkap"],
            body: payloadUkuranMitra,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await createService(prisma, request, reply),
   );

   fastify.put(
      "/:id_ukuran_mitra",
      {
         schema: {
            tags: ["Data Pelengkap"],
            params: id_ukuran_mitra,
            body: payloadUkuranMitra,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await updateService(prisma, request, reply),
   );

   fastify.delete(
      "/:id_ukuran_mitra",
      {
         schema: {
            tags: ["Data Pelengkap"],
            params: id_ukuran_mitra,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await deleteService(prisma, request, reply),
   );

   fastify.get(
      "/:id_ukuran_mitra",
      {
         schema: {
            tags: ["Data Pelengkap"],
            params: id_ukuran_mitra,
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getDetailService(prisma, request, reply),
   );
};

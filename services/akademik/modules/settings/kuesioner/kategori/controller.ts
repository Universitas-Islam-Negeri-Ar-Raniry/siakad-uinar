import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { paginationQuerySchema, responseDataTable, responseSubmitSuccess, responseSuccess } from "../../../../common/schema";
import { createService, deleteService, getAllService, getDetailService, updateService } from "./service";
import { id_kategori_kuesioner, payloadKategoriKuesioner } from "./schema";

export const settingsKuesionerKategoriController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;

   fastify.get(
      "",
      {
         schema: {
            tags: ["Settings"],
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
            tags: ["Settings"],
            body: payloadKategoriKuesioner,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await createService(prisma, request, reply),
   );

   fastify.put(
      "/:id_kategori_kuesioner",
      {
         schema: {
            tags: ["Settings"],
            params: id_kategori_kuesioner,
            body: payloadKategoriKuesioner,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await updateService(prisma, request, reply),
   );

   fastify.delete(
      "/:id_kategori_kuesioner",
      {
         schema: {
            tags: ["Settings"],
            params: id_kategori_kuesioner,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await deleteService(prisma, request, reply),
   );

   fastify.get(
      "/:id_kategori_kuesioner",
      {
         schema: {
            tags: ["Settings"],
            params: id_kategori_kuesioner,
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getDetailService(prisma, request, reply),
   );
};

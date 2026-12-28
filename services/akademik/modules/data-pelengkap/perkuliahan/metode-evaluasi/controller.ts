import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import {
   paginationQuerySchema,
   paramsIDSchema,
   responseDataTable,
   responseSubmitSuccess,
   responseSuccess,
} from "../../../../common/schema";
import { createService, deleteService, getAllService, getDetailService, getOptionsService, updateService } from "./service";
import { schemaBodyMetodeEvaluasi } from "./schema";

export const dataPelengkapanPerkuliahanMetodeEvaluasiController: FastifyPluginAsync = async (fastify) => {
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

   fastify.get(
      "/options",
      {
         schema: {
            tags: ["Data Pelengkap"],
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getOptionsService(prisma, reply),
   );

   fastify.post(
      "",
      {
         schema: {
            tags: ["Data Pelengkap"],
            body: schemaBodyMetodeEvaluasi,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await createService(prisma, request, reply),
   );

   fastify.get(
      "/:id",
      {
         schema: {
            tags: ["Data Pelengkap"],
            params: paramsIDSchema,
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getDetailService(prisma, request, reply),
   );

   fastify.put(
      "/:id",
      {
         schema: {
            tags: ["Data Pelengkap"],
            params: paramsIDSchema,
            body: schemaBodyMetodeEvaluasi,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await updateService(prisma, request, reply),
   );

   fastify.delete(
      "/:id",
      {
         schema: {
            tags: ["Data Pelengkap"],
            params: paramsIDSchema,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await deleteService(prisma, request, reply),
   );
};

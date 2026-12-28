import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import {
   paginationQuerySchema,
   paramsIDUuidSchema,
   responseDataTable,
   responseSubmitSuccess,
   responseSuccess,
} from "../../../../common/schema";
import { schemaBody } from "./schema";
import { createService, deleteService, getAllService, getDetailService, updateService } from "./service";

export const dataPelengkapanPerkuliahanJenisPertemuanController: FastifyPluginAsync = async (fastify) => {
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
      "/:id",
      {
         schema: {
            tags: ["Data Pelengkap"],
            params: paramsIDUuidSchema,
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => {
         return await getDetailService(prisma, request, reply);
      },
   );

   fastify.post(
      "",
      {
         schema: {
            tags: ["Data Pelengkap"],
            body: schemaBody,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => {
         return await createService(prisma, request, reply);
      },
   );

   fastify.put(
      "/:id",
      {
         schema: {
            tags: ["Data Pelengkap"],
            params: paramsIDUuidSchema,
            body: schemaBody,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => {
         return await updateService(prisma, request, reply);
      },
   );

   fastify.delete(
      "/:id",
      {
         schema: {
            tags: ["Data Pelengkap"],
            params: paramsIDUuidSchema,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => {
         return await deleteService(prisma, request, reply);
      },
   );
};

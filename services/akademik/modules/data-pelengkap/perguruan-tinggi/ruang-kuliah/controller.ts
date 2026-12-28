import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import {
   paginationQuerySchema,
   paramsIDUuidSchema,
   responseDataTable,
   responseSubmitSuccess,
   responseSuccess,
} from "../../../../common/schema";
import { createService, deleteService, getAllService, getDetailService, getOptionsService, updateService } from "./service";
import { schemaBody } from "./schema";

export const dataPelengkapPerguruanTinggiRuangKuliahController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;

   // get all data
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

   // get all options data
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
      async (request: FastifyRequest, reply: FastifyReply) => await getOptionsService(prisma, request, reply),
   );

   // get detail data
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
      async (request: FastifyRequest, reply: FastifyReply) => await getDetailService(prisma, request, reply),
   );

   // create data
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
      async (request: FastifyRequest, reply: FastifyReply) => await createService(prisma, request, reply),
   );

   // update data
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
      async (request: FastifyRequest, reply: FastifyReply) => await updateService(prisma, request, reply),
   );

   // delete data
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
      async (request: FastifyRequest, reply: FastifyReply) => await deleteService(prisma, request, reply),
   );
};

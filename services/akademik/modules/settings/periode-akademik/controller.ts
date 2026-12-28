import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { paginationQuerySchema, paramsIDSchema, responseDataTable, responseSubmitSuccess, responseSuccess } from "../../../common/schema";
import { createService, deleteService, getAllService, getDetailService, getOptionsService, updateService } from "./service";
import { schemaBody } from "./schema";

export const settingsPeriodeAkademikController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;

   // get all data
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

   fastify.get(
      "/:id",
      {
         schema: {
            tags: ["Settings"],
            params: paramsIDSchema,
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getDetailService(prisma, request, reply),
   );

   fastify.get(
      "/options",
      {
         schema: {
            tags: ["Settings"],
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
            tags: ["Settings"],
            body: schemaBody,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await createService(prisma, request, reply),
   );

   fastify.put(
      "/:id",
      {
         schema: {
            tags: ["Settings"],
            params: paramsIDSchema,
            body: schemaBody,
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
            tags: ["Settings"],
            params: paramsIDSchema,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await deleteService(prisma, request, reply),
   );
};

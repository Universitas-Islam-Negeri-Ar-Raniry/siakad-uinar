import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import {
   paginationQuerySchema,
   paramsIDUuidSchema,
   responseDataTable,
   responseSubmitSuccess,
   responseSuccess,
} from "../../../../common/schema";
import { PrismaClient } from "../../../../../../generated/prisma/client";
import { createService, deleteService, getAllService, getDetailService, getOptionsService, updateService } from "./service";
import { schemaBody } from "./schema";

export const dataPelengkapPerguruanTinggiKalenderAkademikController: FastifyPluginAsync = async (fastify) => {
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
      async (request: FastifyRequest, reply: FastifyReply) => await getAllService(prisma as PrismaClient, request, reply),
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
      async (request: FastifyRequest, reply: FastifyReply) => await getOptionsService(prisma as PrismaClient, reply),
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
      async (request: FastifyRequest, reply: FastifyReply) => await getDetailService(prisma as PrismaClient, request, reply),
   );

   fastify.post(
      "/",
      {
         schema: {
            tags: ["Data Pelengkap"],
            body: schemaBody,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await createService(prisma as PrismaClient, request, reply),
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
      async (request: FastifyRequest, reply: FastifyReply) => await updateService(prisma as PrismaClient, request, reply),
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
      async (request: FastifyRequest, reply: FastifyReply) => await deleteService(prisma as PrismaClient, request, reply),
   );
};

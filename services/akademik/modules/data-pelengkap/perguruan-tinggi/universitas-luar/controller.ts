import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { paginationQuerySchema, responseDataTable } from "../../../../common/schema";
import { PrismaClient } from "../../../../../../generated/prisma/client";
import { getAllService } from "./service";

export const dataPelengkapPerguruanTinggiUniversitasLuarController: FastifyPluginAsync = async (fastify) => {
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
};

import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { paramsIDUuidSchema, querystringPeriode, responseDataTable, responseSuccess } from "../../../common/schema";
import { querystringDaftar, responseOptions } from "./schema";
import { getAllService, getDetailService, getOptionsService } from "./service";

export const perkuliahanMataKuliahController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;

   fastify.get(
      "",
      {
         schema: {
            tags: ["Perkuliahan"],
            querystring: querystringDaftar,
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
            tags: ["Perkuliahan"],
            response: {
               200: responseOptions,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getOptionsService(prisma, request, reply),
   );

   fastify.get(
      "/:id",
      {
         schema: {
            tags: ["Perkuliahan"],
            params: paramsIDUuidSchema,
            querystring: querystringPeriode,
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getDetailService(prisma, request, reply),
   );
};

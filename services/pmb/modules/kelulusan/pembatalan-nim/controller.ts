import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { responseDataTable, responseSuccess } from "../../../common/schema";
import { bodyBatalkan, paramsPendaftar, queryPembatalan } from "./schema";
import { batalkanNimService, getAllService, getDampakService, getFormOptionsService } from "./service";

const tags = ["Kelulusan"];

export const kelulusanPembatalanNimController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;

   fastify.get(
      "",
      { schema: { tags, querystring: queryPembatalan, response: { 200: responseDataTable } } },
      async (request: FastifyRequest, reply: FastifyReply) => await getAllService(prisma, request, reply),
   );

   fastify.get(
      "/form-options",
      { schema: { tags, response: { 200: responseSuccess } } },
      async (request: FastifyRequest, reply: FastifyReply) => await getFormOptionsService(prisma, request, reply),
   );

   fastify.get(
      "/:id_pendaftar/dampak",
      { schema: { tags, params: paramsPendaftar } },
      async (request: FastifyRequest, reply: FastifyReply) => await getDampakService(prisma, request, reply),
   );

   fastify.post(
      "/:id_pendaftar",
      { schema: { tags, params: paramsPendaftar, body: bodyBatalkan } },
      async (request: FastifyRequest, reply: FastifyReply) => await batalkanNimService(prisma, request, reply),
   );
};

import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { responseDataTable, responseSuccess } from "../../../common/schema";
import { queryFilter, queryRingkasan, querySyarat } from "./schema";
import { eksporService, getAllService, getRingkasanService } from "./service";

const tags = ["Seleksi"];

export const seleksiSyaratSeleksiController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;

   fastify.get(
      "/ringkasan",
      { schema: { tags, querystring: queryRingkasan, response: { 200: responseSuccess } } },
      async (request: FastifyRequest, reply: FastifyReply) => await getRingkasanService(prisma, request, reply),
   );

   fastify.get(
      "/ekspor",
      { schema: { tags, querystring: queryFilter } },
      async (request: FastifyRequest, reply: FastifyReply) => await eksporService(prisma, request, reply),
   );

   fastify.get(
      "",
      { schema: { tags, querystring: querySyarat, response: { 200: responseDataTable } } },
      async (request: FastifyRequest, reply: FastifyReply) => await getAllService(prisma, request, reply),
   );
};

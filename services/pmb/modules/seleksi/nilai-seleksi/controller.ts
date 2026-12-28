import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { responseDataTable, responseSuccess } from "../../../common/schema";
import { queryFilter, queryNilai, queryRingkasan } from "./schema";
import { eksporService, getAllService, getFormOptionsService, getRingkasanService } from "./service";

const tags = ["Seleksi"];

export const seleksiNilaiSeleksiController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;

   fastify.get(
      "/ringkasan",
      { schema: { tags, querystring: queryRingkasan, response: { 200: responseSuccess } } },
      async (request: FastifyRequest, reply: FastifyReply) => await getRingkasanService(prisma, request, reply),
   );

   fastify.get(
      "/form-options",
      { schema: { tags, response: { 200: responseSuccess } } },
      async (request: FastifyRequest, reply: FastifyReply) => await getFormOptionsService(prisma, request, reply),
   );

   fastify.get(
      "/ekspor",
      { schema: { tags, querystring: queryFilter } },
      async (request: FastifyRequest, reply: FastifyReply) => await eksporService(prisma, request, reply),
   );

   fastify.get(
      "",
      { schema: { tags, querystring: queryNilai, response: { 200: responseDataTable } } },
      async (request: FastifyRequest, reply: FastifyReply) => await getAllService(prisma, request, reply),
   );
};

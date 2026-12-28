import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { responseDataTable, responseSubmitSuccess, responseSuccess } from "../../../common/schema";
import { bodyDihubungi, paramsPendaftar, queryFilter, queryKelengkapan, queryRingkasan } from "./schema";
import { eksporService, getAllService, getRingkasanService, ubahDihubungiService } from "./service";

const tags = ["Seleksi"];

export const seleksiKelengkapanSyaratController: FastifyPluginAsync = async (fastify) => {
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

   fastify.put(
      "/:id_pendaftar/dihubungi",
      { schema: { tags, params: paramsPendaftar, body: bodyDihubungi, response: { 200: responseSubmitSuccess } } },
      async (request: FastifyRequest, reply: FastifyReply) => await ubahDihubungiService(prisma, request, reply),
   );

   fastify.get(
      "",
      { schema: { tags, querystring: queryKelengkapan, response: { 200: responseDataTable } } },
      async (request: FastifyRequest, reply: FastifyReply) => await getAllService(prisma, request, reply),
   );
};

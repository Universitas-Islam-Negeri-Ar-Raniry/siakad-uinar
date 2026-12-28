import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { responseDataTable, responseSuccess } from "../../../common/schema";
import { bodySimpan, bodyTerapkan, paramsPendaftar, queryDaftar, queryRingkasan } from "./schema";
import { getAllService, getFormOptionsService, getRingkasanService, simpanService, terapkanSaranService } from "./service";

const tags = ["Kelulusan"];

export const kelulusanRekomendasiProdiController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;

   fastify.get(
      "/form-options",
      { schema: { tags, response: { 200: responseSuccess } } },
      async (request: FastifyRequest, reply: FastifyReply) => await getFormOptionsService(prisma, request, reply),
   );

   fastify.get(
      "/ringkasan",
      { schema: { tags, querystring: queryRingkasan } },
      async (request: FastifyRequest, reply: FastifyReply) => await getRingkasanService(prisma, request, reply),
   );

   fastify.post(
      "/terapkan-saran",
      { schema: { tags, body: bodyTerapkan } },
      async (request: FastifyRequest, reply: FastifyReply) => await terapkanSaranService(prisma, request, reply),
   );

   fastify.get(
      "",
      { schema: { tags, querystring: queryDaftar, response: { 200: responseDataTable } } },
      async (request: FastifyRequest, reply: FastifyReply) => await getAllService(prisma, request, reply),
   );

   fastify.put(
      "/:id_pendaftar",
      { schema: { tags, params: paramsPendaftar, body: bodySimpan } },
      async (request: FastifyRequest, reply: FastifyReply) => await simpanService(prisma, request, reply),
   );
};

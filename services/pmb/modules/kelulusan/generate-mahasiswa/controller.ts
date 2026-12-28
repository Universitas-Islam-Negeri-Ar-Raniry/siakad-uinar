import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { responseDataTable, responseSuccess } from "../../../common/schema";
import { bodyGenerate, queryGenerate, queryRingkasan } from "./schema";
import { generateService, getAllService, getFormOptionsService, getRingkasanService } from "./service";

const tags = ["Kelulusan"];

export const kelulusanGenerateMahasiswaController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;

   fastify.get(
      "",
      { schema: { tags, querystring: queryGenerate, response: { 200: responseDataTable } } },
      async (request: FastifyRequest, reply: FastifyReply) => await getAllService(prisma, request, reply),
   );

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

   fastify.post(
      "",
      { schema: { tags, body: bodyGenerate, response: { 200: responseSuccess } } },
      async (request: FastifyRequest, reply: FastifyReply) => await generateService(prisma, request, reply),
   );
};

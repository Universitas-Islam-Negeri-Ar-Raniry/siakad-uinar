import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { responseDataTable, responseSuccess } from "../../../common/schema";
import { queryPengisian, queryRingkasan } from "./schema";
import { getAllService, getRingkasanService } from "./service";

const tags = ["Seleksi"];

export const seleksiPengisianNilaiController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;

   fastify.get(
      "/ringkasan",
      { schema: { tags, querystring: queryRingkasan, response: { 200: responseSuccess } } },
      async (request: FastifyRequest, reply: FastifyReply) => await getRingkasanService(prisma, request, reply),
   );

   fastify.get(
      "",
      { schema: { tags, querystring: queryPengisian, response: { 200: responseDataTable } } },
      async (request: FastifyRequest, reply: FastifyReply) => await getAllService(prisma, request, reply),
   );
};

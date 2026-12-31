import type { FastifyPluginAsync } from "fastify";
import { cetakKhsService, cetakKrsService, cetakTranskripService } from "./service";

const queryPeriode = {
   type: "object",
   required: ["id_periode"],
   properties: { id_periode: { type: "integer", minimum: 10000, maximum: 99999 } },
};

export const cetakController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;

   fastify.get("/khs", { schema: { tags: ["Cetak"], querystring: queryPeriode } }, (request, reply) => cetakKhsService(prisma, request, reply));
   fastify.get("/krs", { schema: { tags: ["Cetak"], querystring: queryPeriode } }, (request, reply) => cetakKrsService(prisma, request, reply));
   fastify.get("/transkrip", { schema: { tags: ["Cetak"] } }, (request, reply) => cetakTranskripService(prisma, request, reply));
};

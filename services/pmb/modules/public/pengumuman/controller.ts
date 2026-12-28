import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { idPengumumanPublik, responsePengumumanPublikDetail, responsePengumumanPublikList } from "./schema";
import { getAllPengumumanService, getDetailPengumumanService } from "./service";

export const publicPengumumanController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;

   fastify.get(
      "",
      { schema: { tags: ["Publik"], security: [], response: { 200: responsePengumumanPublikList } } },
      async (request: FastifyRequest, reply: FastifyReply) => await getAllPengumumanService(prisma, request, reply),
   );

   fastify.get(
      "/:id",
      {
         schema: {
            tags: ["Publik"],
            security: [],
            params: idPengumumanPublik,
            response: { 200: responsePengumumanPublikDetail },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getDetailPengumumanService(prisma, request, reply),
   );
};

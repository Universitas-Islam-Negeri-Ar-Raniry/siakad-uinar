import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { idProgramStudiPublik, responseProdiPublikDetail, responseProdiPublikList } from "./schema";
import { getAllProdiService, getDetailProdiService } from "./service";

export const publicProdiController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;

   fastify.get(
      "",
      { schema: { tags: ["Publik"], security: [], response: { 200: responseProdiPublikList } } },
      async (request: FastifyRequest, reply: FastifyReply) => await getAllProdiService(prisma, request, reply),
   );

   fastify.get(
      "/:id",
      {
         schema: {
            tags: ["Publik"],
            security: [],
            params: idProgramStudiPublik,
            response: { 200: responseProdiPublikDetail },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getDetailProdiService(prisma, request, reply),
   );
};

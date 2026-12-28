import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { responseLists } from "../../../../common/schema";
import { getAllService } from "./service";

export const portalKegiatanMonitoringKalenderController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;

   fastify.get(
      "",
      {
         schema: {
            tags: ["Portal"],
            response: {
               200: responseLists,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getAllService(prisma, request, reply),
   );
};

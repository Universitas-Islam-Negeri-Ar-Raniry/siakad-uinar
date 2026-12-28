import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { getAllService } from "./service";

export const settingsSyncJobStatusController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;

   fastify.get(
      "",
      {
         schema: {
            tags: ["Settings"],
         },
      },
      async (_request: FastifyRequest, reply: FastifyReply) => await getAllService(prisma, reply),
   );
};

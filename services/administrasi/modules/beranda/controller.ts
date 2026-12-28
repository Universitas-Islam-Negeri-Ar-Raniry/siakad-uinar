import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { responseSuccess } from "../../common/schema";
import { getRingkasanService } from "./service";

export const berandaController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;

   fastify.get(
      "",
      {
         schema: {
            tags: ["Beranda"],
            response: {
               200: responseSuccess,
            },
         },
      },
      async (_request: FastifyRequest, reply: FastifyReply) => await getRingkasanService(prisma, reply),
   );
};

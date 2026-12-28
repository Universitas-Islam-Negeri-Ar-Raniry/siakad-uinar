import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { responseSuccess } from "../../../common/schema";
import { getTranskripService } from "./service";

export const hasilStudiTranskripController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;

   fastify.get(
      "",
      {
         schema: {
            tags: ["Hasil Studi"],
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getTranskripService(prisma, request, reply),
   );
};

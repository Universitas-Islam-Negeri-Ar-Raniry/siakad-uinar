import { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { responseSuccess } from "../../../../common/schema";
import { getAllService } from "./service";

export const perkuliahanKelasMonitoringRuangController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;

   fastify.get(
      "",
      {
         schema: {
            tags: ["Perkuliahan"],
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getAllService(prisma, request, reply),
   );
};

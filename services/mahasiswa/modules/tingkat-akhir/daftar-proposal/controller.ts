import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { responseSuccess } from "../../../common/schema";
import { getDaftarProposalService } from "./service";

export const tingkatAkhirDaftarProposalController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;

   fastify.get(
      "",
      {
         schema: {
            tags: ["Tingkat Akhir"],
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getDaftarProposalService(prisma, request, reply),
   );
};

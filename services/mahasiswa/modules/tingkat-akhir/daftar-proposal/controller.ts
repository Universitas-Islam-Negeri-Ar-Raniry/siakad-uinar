import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { responseSubmitSuccess, responseSuccess } from "../../../common/schema";
import { payloadProposal } from "./schema";
import { ajukanProposalService, getDaftarProposalService } from "./service";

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

   fastify.post(
      "",
      {
         schema: {
            tags: ["Tingkat Akhir"],
            body: payloadProposal,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await ajukanProposalService(prisma, request, reply),
   );
};

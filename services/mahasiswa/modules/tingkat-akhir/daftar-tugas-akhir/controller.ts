import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { responseSuccess } from "../../../common/schema";
import { getDaftarTugasAkhirService } from "./service";

export const tingkatAkhirDaftarTugasAkhirController: FastifyPluginAsync = async (fastify) => {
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
      async (request: FastifyRequest, reply: FastifyReply) => await getDaftarTugasAkhirService(prisma, request, reply),
   );
};

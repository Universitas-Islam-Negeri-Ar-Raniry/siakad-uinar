import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { responseLists } from "../../../common/schema";
import { getKartuHasilStudiService } from "./service";

export const hasilStudiKartuHasilStudiController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;

   fastify.get(
      "",
      {
         schema: {
            tags: ["Hasil Studi"],
            response: {
               200: responseLists,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getKartuHasilStudiService(prisma, request, reply),
   );
};

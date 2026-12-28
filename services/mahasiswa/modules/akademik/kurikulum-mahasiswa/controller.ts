import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { responseLists } from "../../../common/schema";
import { getKurikulumMahasiswaService } from "./service";

export const akademikKurikulumMahasiswaController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;

   fastify.get(
      "",
      {
         schema: {
            tags: ["Akademik"],
            response: {
               200: responseLists,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getKurikulumMahasiswaService(prisma, request, reply),
   );
};

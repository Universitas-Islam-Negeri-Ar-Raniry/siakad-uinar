import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { responseLists } from "../../../common/schema";
import { getNilaiMahasiswaService } from "./service";

export const akademikNilaiMahasiswaController: FastifyPluginAsync = async (fastify) => {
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
      async (request: FastifyRequest, reply: FastifyReply) => await getNilaiMahasiswaService(prisma, request, reply),
   );
};

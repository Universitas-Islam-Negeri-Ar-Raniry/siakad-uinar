import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { responseLists } from "../../../common/schema";
import { getAllService, getOptionsService } from "./service";

export const jadwalKalenderAkademikController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;

   fastify.get(
      "",
      {
         schema: {
            tags: ["Jadwal"],
            querystring: {
               type: "object",
               properties: {
                  id_periode: { type: "integer", minimum: 1 },
               },
            },
            response: {
               200: responseLists,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getAllService(prisma, request, reply),
   );

   fastify.get(
      "/options",
      {
         schema: {
            tags: ["Jadwal"],
            response: {
               200: responseLists,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getOptionsService(prisma, request, reply),
   );
};

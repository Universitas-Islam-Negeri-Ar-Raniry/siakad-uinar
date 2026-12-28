import { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { paginationQuerySchema, responseDataTable } from "../../../../common/schema";
import { getAllService } from "./service";

export const perkuliahanDataYudisiumPenomoranDokumenController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;

   fastify.get(
      "",
      {
         schema: {
            tags: ["Perkuliahan"],
            querystring: {
               allOf: [paginationQuerySchema],
            },
            response: {
               200: responseDataTable,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getAllService(prisma, request, reply),
   );
};

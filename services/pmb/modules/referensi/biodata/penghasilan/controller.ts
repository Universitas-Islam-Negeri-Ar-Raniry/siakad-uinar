import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { responseDataTable, responseSubmitSuccess } from "../../../../common/schema";
import { id_penghasilan, payloadPenghasilan, queryPenghasilan } from "./schema";
import { getAllService, updateService } from "./service";

export const referensiBiodataPenghasilanController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;

   fastify.get(
      "",
      {
         schema: {
            tags: ["Referensi"],
            querystring: queryPenghasilan,
            response: {
               200: responseDataTable,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getAllService(prisma, request, reply),
   );

   fastify.put(
      "/:id_penghasilan",
      {
         schema: {
            tags: ["Referensi"],
            params: id_penghasilan,
            body: payloadPenghasilan,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await updateService(prisma, request, reply),
   );
};

import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { responseDataTable, responseSubmitSuccess } from "../../../../common/schema";
import { id_agama, payloadAgama, queryAgama } from "./schema";
import { getAllService, updateService } from "./service";

export const referensiBiodataAgamaController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;

   fastify.get(
      "",
      {
         schema: {
            tags: ["Referensi"],
            querystring: queryAgama,
            response: {
               200: responseDataTable,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getAllService(prisma, request, reply),
   );

   fastify.put(
      "/:id_agama",
      {
         schema: {
            tags: ["Referensi"],
            params: id_agama,
            body: payloadAgama,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await updateService(prisma, request, reply),
   );
};

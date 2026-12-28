import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { responseDataTable, responseSubmitSuccess } from "../../../../common/schema";
import { id_pekerjaan, payloadPekerjaan, queryPekerjaan } from "./schema";
import { getAllService, updateService } from "./service";

export const referensiBiodataPekerjaanController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;

   fastify.get(
      "",
      {
         schema: {
            tags: ["Referensi"],
            querystring: queryPekerjaan,
            response: {
               200: responseDataTable,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getAllService(prisma, request, reply),
   );

   fastify.put(
      "/:id_pekerjaan",
      {
         schema: {
            tags: ["Referensi"],
            params: id_pekerjaan,
            body: payloadPekerjaan,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await updateService(prisma, request, reply),
   );
};

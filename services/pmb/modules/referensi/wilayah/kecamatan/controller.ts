import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { responseDataTable, responseSubmitSuccess, responseSuccess } from "../../../../common/schema";
import { id_kecamatan, payloadKecamatan, queryKecamatan } from "./schema";
import { getAllService, getDetailService, updateService } from "./service";

export const referensiWilayahKecamatanController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;

   fastify.get(
      "",
      {
         schema: {
            tags: ["Referensi"],
            querystring: queryKecamatan,
            response: {
               200: responseDataTable,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getAllService(prisma, request, reply),
   );

   fastify.put(
      "/:id_kecamatan",
      {
         schema: {
            tags: ["Referensi"],
            params: id_kecamatan,
            body: payloadKecamatan,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await updateService(prisma, request, reply),
   );

   fastify.get(
      "/:id_kecamatan",
      {
         schema: {
            tags: ["Referensi"],
            params: id_kecamatan,
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getDetailService(prisma, request, reply),
   );
};

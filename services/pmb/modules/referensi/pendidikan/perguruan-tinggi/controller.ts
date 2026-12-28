import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { responseDataTable, responseSubmitSuccess, responseSuccess } from "../../../../common/schema";
import { id_perguruan_tinggi, payloadPerguruanTinggi, queryPerguruanTinggi } from "./schema";
import { getAllService, getDetailService, updateService } from "./service";

export const referensiPendidikanPerguruanTinggiController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;

   fastify.get(
      "",
      {
         schema: {
            tags: ["Referensi"],
            querystring: queryPerguruanTinggi,
            response: {
               200: responseDataTable,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getAllService(prisma, request, reply),
   );

   fastify.put(
      "/:id_perguruan_tinggi",
      {
         schema: {
            tags: ["Referensi"],
            params: id_perguruan_tinggi,
            body: payloadPerguruanTinggi,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await updateService(prisma, request, reply),
   );

   fastify.get(
      "/:id_perguruan_tinggi",
      {
         schema: {
            tags: ["Referensi"],
            params: id_perguruan_tinggi,
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getDetailService(prisma, request, reply),
   );
};

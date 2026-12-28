import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { responseDataTable, responseSubmitSuccess, responseSuccess } from "../../../../common/schema";
import { id_tingkat_pend, payloadPemetaanJenjang, queryPemetaanJenjang } from "./schema";
import { getAllService, getDetailService, getFormOptionsService, updateService } from "./service";

export const referensiPendidikanPemetaanJenjangController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;

   fastify.get(
      "",
      {
         schema: {
            tags: ["Referensi"],
            querystring: queryPemetaanJenjang,
            response: {
               200: responseDataTable,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getAllService(prisma, request, reply),
   );

   fastify.get(
      "/form-options",
      {
         schema: {
            tags: ["Referensi"],
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getFormOptionsService(prisma, request, reply),
   );

   fastify.get(
      "/:id_tingkat_pend",
      {
         schema: {
            tags: ["Referensi"],
            params: id_tingkat_pend,
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getDetailService(prisma, request, reply),
   );

   fastify.put(
      "/:id_tingkat_pend",
      {
         schema: {
            tags: ["Referensi"],
            params: id_tingkat_pend,
            body: payloadPemetaanJenjang,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await updateService(prisma, request, reply),
   );
};

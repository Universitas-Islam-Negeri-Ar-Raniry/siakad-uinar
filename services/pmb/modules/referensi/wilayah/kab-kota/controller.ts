import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { responseDataTable, responseSubmitSuccess, responseSuccess } from "../../../../common/schema";
import { id_kab_kota, payloadKabKota, queryKabKota } from "./schema";
import { getAllService, getDetailService, updateService } from "./service";

export const referensiWilayahKabKotaController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;

   fastify.get(
      "",
      {
         schema: {
            tags: ["Referensi"],
            querystring: queryKabKota,
            response: {
               200: responseDataTable,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getAllService(prisma, request, reply),
   );

   fastify.put(
      "/:id_kab_kota",
      {
         schema: {
            tags: ["Referensi"],
            params: id_kab_kota,
            body: payloadKabKota,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await updateService(prisma, request, reply),
   );

   fastify.get(
      "/:id_kab_kota",
      {
         schema: {
            tags: ["Referensi"],
            params: id_kab_kota,
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getDetailService(prisma, request, reply),
   );
};

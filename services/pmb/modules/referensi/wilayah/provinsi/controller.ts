import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { responseDataTable, responseSubmitSuccess, responseSuccess } from "../../../../common/schema";
import { id_provinsi, payloadProvinsi, queryProvinsi } from "./schema";
import { getAllService, getDetailService, updateService } from "./service";

export const referensiWilayahProvinsiController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;

   fastify.get(
      "",
      {
         schema: {
            tags: ["Referensi"],
            querystring: queryProvinsi,
            response: {
               200: responseDataTable,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getAllService(prisma, request, reply),
   );

   fastify.put(
      "/:id_provinsi",
      {
         schema: {
            tags: ["Referensi"],
            params: id_provinsi,
            body: payloadProvinsi,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await updateService(prisma, request, reply),
   );

   fastify.get(
      "/:id_provinsi",
      {
         schema: {
            tags: ["Referensi"],
            params: id_provinsi,
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getDetailService(prisma, request, reply),
   );
};

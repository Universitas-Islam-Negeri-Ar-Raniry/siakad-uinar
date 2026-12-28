import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { paginationQuerySchema, responseDataTable, responseSubmitSuccess, responseSuccess } from "../../../common/schema";
import { id_all_pt, payloadPerguruanTinggiLuar } from "./schema";
import { getAllService, getDetailService, updateService } from "./service";

export const dataPelengkapPerguruanTinggiLuarController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;

   fastify.get(
      "",
      {
         schema: {
            tags: ["Data Pelengkap"],
            querystring: paginationQuerySchema,
            response: {
               200: responseDataTable,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getAllService(prisma, request, reply),
   );

   fastify.put(
      "/:id_all_pt",
      {
         schema: {
            tags: ["Data Pelengkap"],
            params: id_all_pt,
            body: payloadPerguruanTinggiLuar,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await updateService(prisma, request, reply),
   );

   fastify.get(
      "/:id_all_pt",
      {
         schema: {
            tags: ["Data Pelengkap"],
            params: id_all_pt,
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getDetailService(prisma, request, reply),
   );
};

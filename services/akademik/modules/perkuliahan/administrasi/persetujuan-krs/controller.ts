import { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { paginationQuerySchema, responseDataTable, responseSubmitSuccess, responseSuccess } from "../../../../common/schema";
import { filterKrs, id_krs, kembalikanKrs, setujuiKrs } from "./schema";
import { getAllService, getDetailService, getOptionsService, kembalikanKrsService, setujuiKrsService } from "./service";

export const perkuliahanAdministrasiPersetujuanKrsController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;

   fastify.get(
      "",
      {
         schema: {
            tags: ["Perkuliahan"],
            querystring: {
               allOf: [paginationQuerySchema, filterKrs],
            },
            response: {
               200: responseDataTable,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getAllService(prisma, request, reply),
   );

   fastify.get(
      "/options",
      {
         schema: {
            tags: ["Perkuliahan"],
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getOptionsService(prisma, request, reply),
   );

   fastify.get(
      "/:id_krs",
      {
         schema: {
            tags: ["Perkuliahan"],
            params: id_krs,
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getDetailService(prisma, request, reply),
   );

   fastify.put(
      "/setujui",
      {
         schema: {
            tags: ["Perkuliahan"],
            body: setujuiKrs,
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await setujuiKrsService(prisma, request, reply),
   );

   fastify.put(
      "/kembalikan/:id_krs",
      {
         schema: {
            tags: ["Perkuliahan"],
            params: id_krs,
            body: kembalikanKrs,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await kembalikanKrsService(prisma, request, reply),
   );
};

import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { paramsIDUuidSchema, querystringPeriode, responseLists, responseSuccess } from "../../../common/schema";
import { getPeriodeMengajarService } from "../../../helpers/pengajar";
import { getAllService, getDetailService } from "./service";

export const perkuliahanKelasKuliahController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;

   fastify.get(
      "",
      {
         schema: {
            tags: ["Perkuliahan"],
            querystring: querystringPeriode,
            response: {
               200: responseLists,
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
               200: responseLists,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getPeriodeMengajarService(prisma, request, reply),
   );

   fastify.get(
      "/:id",
      {
         schema: {
            tags: ["Perkuliahan"],
            params: paramsIDUuidSchema,
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getDetailService(prisma, request, reply),
   );
};

import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { querystringPeriode, responseLists } from "../../../common/schema";
import { getPeriodeMengajarService } from "../../../helpers/pengajar";
import { getAllService } from "./service";

export const jadwalJadwalSemesterController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;

   fastify.get(
      "",
      {
         schema: {
            tags: ["Jadwal"],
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
            tags: ["Jadwal"],
            response: {
               200: responseLists,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getPeriodeMengajarService(prisma, request, reply),
   );
};

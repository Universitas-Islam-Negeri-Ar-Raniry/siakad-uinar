import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { responseSuccess } from "../../../common/schema";
import { getJadwalMingguIniService } from "./service";

export const jadwalJadwalMingguIniController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;

   fastify.get(
      "",
      {
         schema: {
            tags: ["Jadwal"],
            querystring: {
               type: "object",
               properties: {
                  tanggal: { type: "string", pattern: "^\\d{4}-\\d{2}-\\d{2}$" },
               },
            },
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getJadwalMingguIniService(prisma, request, reply),
   );
};

import { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { responseLists, responseSubmitSuccess, responseSuccess } from "../../../../common/schema";
import { getAllService, getOptionsService, submitKonfigurasiService } from "./service";
import { payloadKonfigurasi } from "./schema";

export const perkuliahanSemesterPendekKonfigurasiController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;

   fastify.get(
      "",
      {
         schema: {
            tags: ["Perkuliahan"],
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
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getOptionsService(prisma, request, reply),
   );

   fastify.post(
      "",
      {
         schema: {
            tags: ["Perkuliahan"],
            body: payloadKonfigurasi,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await submitKonfigurasiService(prisma, request, reply),
   );
};

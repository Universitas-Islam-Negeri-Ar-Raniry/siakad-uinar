import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { paginationQuerySchema, responseDataTable, responseLists, responseSubmitSuccess, responseSuccess } from "../../common/schema";
import { createService, deleteService, getDetailService, getOpsiProgramStudiService, getPenggunaService, updateService } from "./service";
import { payloadPengguna, username } from "./schema";

export const penggunaController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;

   fastify.get(
      "",
      {
         schema: {
            tags: ["Beranda"],
            querystring: paginationQuerySchema,
            response: {
               200: responseDataTable,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getPenggunaService(prisma, request, reply),
   );

   fastify.post(
      "",
      {
         schema: {
            tags: ["Beranda"],
            body: payloadPengguna,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await createService(prisma, request, reply),
   );

   fastify.get(
      "/opsi/program-studi",
      {
         schema: {
            tags: ["Beranda"],
            response: {
               200: responseLists,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getOpsiProgramStudiService(prisma, request, reply),
   );

   fastify.delete(
      "/:username",
      {
         schema: {
            tags: ["Beranda"],
            params: username,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await deleteService(prisma, request, reply),
   );

   fastify.get(
      "/:username",
      {
         schema: {
            tags: ["Beranda"],
            params: username,
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getDetailService(prisma, request, reply),
   );

   fastify.put(
      "/:username",
      {
         schema: {
            tags: ["Beranda"],
            params: username,
            body: payloadPengguna,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await updateService(prisma, request, reply),
   );
};

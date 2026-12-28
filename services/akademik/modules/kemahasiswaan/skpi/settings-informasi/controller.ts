import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { paginationQuerySchema, responseDataTable, responseSubmitSuccess, responseSuccess } from "../../../../common/schema";
import { getAllService, getDetailService, getFormOptionsService, upsertService } from "./service";
import { id_program_studi, payloadSettingsSKPI } from "./schema";

export const kemahasiswaanSkpiSettingsInformasiController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;

   fastify.get(
      "",
      {
         schema: {
            tags: ["Kemahasiswaan"],
            querystring: paginationQuerySchema,
            response: {
               200: responseDataTable,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getAllService(prisma, request, reply),
   );

   fastify.put(
      "/:id_program_studi",
      {
         schema: {
            tags: ["Kemahasiswaan"],
            params: id_program_studi,
            body: payloadSettingsSKPI,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await upsertService(prisma, request, reply),
   );

   fastify.get(
      "/:id_program_studi",
      {
         schema: {
            tags: ["Kemahasiswaan"],
            params: id_program_studi,
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getDetailService(prisma, request, reply),
   );

   fastify.get(
      "/form-options",
      {
         schema: {
            tags: ["Kemahasiswaan"],
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getFormOptionsService(prisma, request, reply),
   );
};

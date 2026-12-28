import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { paginationQuerySchema, responseDataTable, responseSuccess } from "../../../../common/schema";
import { getAllService, getDetailService, getFilterService } from "./service";
import { id_riwayat_pendidikan } from "./schema";

export const kemahasiswaanSKPISKPIMahasiswaController: FastifyPluginAsync = async (fastify) => {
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

   fastify.get(
      "/filter-options",
      {
         schema: {
            tags: ["Kemahasiswaan"],
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getFilterService(prisma, request, reply),
   );

   fastify.get(
      "/:id_riwayat_pendidikan",
      {
         schema: {
            tags: ["Kemahasiswaan"],
            params: id_riwayat_pendidikan,
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getDetailService(prisma, request, reply),
   );
};

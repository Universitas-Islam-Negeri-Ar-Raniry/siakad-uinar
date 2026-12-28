import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { paginationQuerySchema, responseDataTable, responseSubmitSuccess, responseSuccess } from "../../../../common/schema";
import { id_posisi_pekerjaan_mitra, payloadPosisiPekerjaanMitra } from "./schema";
import { createService, deleteService, getAllService, getDetailService, getFormOptionsService, updateService } from "./service";

export const dataPelengkapMitraPosisiPekerjaanMitraController: FastifyPluginAsync = async (fastify) => {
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

   fastify.post(
      "",
      {
         schema: {
            tags: ["Data Pelengkap"],
            body: payloadPosisiPekerjaanMitra,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await createService(prisma, request, reply),
   );

   fastify.put(
      "/:id_posisi_pekerjaan_mitra",
      {
         schema: {
            tags: ["Data Pelengkap"],
            params: id_posisi_pekerjaan_mitra,
            body: payloadPosisiPekerjaanMitra,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await updateService(prisma, request, reply),
   );

   fastify.delete(
      "/:id_posisi_pekerjaan_mitra",
      {
         schema: {
            tags: ["Data Pelengkap"],
            params: id_posisi_pekerjaan_mitra,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await deleteService(prisma, request, reply),
   );

   fastify.get(
      "/:id_posisi_pekerjaan_mitra",
      {
         schema: {
            tags: ["Data Pelengkap"],
            params: id_posisi_pekerjaan_mitra,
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
            tags: ["Data Pelengkap"],
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getFormOptionsService(prisma, request, reply),
   );
};

import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { paginationQuerySchema, responseDataTable, responseSubmitSuccess, responseSuccess } from "../../../../common/schema";
import { id_mata_pelajaran_seleksi, payloadMataPelajaranSeleksi } from "./schema";
import { createService, deleteService, getAllService, getDetailService, updateService } from "./service";

export const referensiSeleksiMataPelajaranSeleksiController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;

   fastify.get(
      "",
      {
         schema: {
            tags: ["Referensi"],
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
            tags: ["Referensi"],
            body: payloadMataPelajaranSeleksi,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await createService(prisma, request, reply),
   );

   fastify.put(
      "/:id_mata_pelajaran_seleksi",
      {
         schema: {
            tags: ["Referensi"],
            params: id_mata_pelajaran_seleksi,
            body: payloadMataPelajaranSeleksi,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await updateService(prisma, request, reply),
   );

   fastify.delete(
      "/:id_mata_pelajaran_seleksi",
      {
         schema: {
            tags: ["Referensi"],
            params: id_mata_pelajaran_seleksi,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await deleteService(prisma, request, reply),
   );

   fastify.get(
      "/:id_mata_pelajaran_seleksi",
      {
         schema: {
            tags: ["Referensi"],
            params: id_mata_pelajaran_seleksi,
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getDetailService(prisma, request, reply),
   );
};

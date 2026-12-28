import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { paginationQuerySchema, responseDataTable, responseSubmitSuccess, responseSuccess } from "../../../../common/schema";
import { createService, deleteService, getAllService, getDetailService, updateService } from "./service";
import { id_peringkat_aktivitas, payloadPeringkatAktivitas } from "./schema";

export const kemahasiswaanAktivitasPeringkatAktivitasController: FastifyPluginAsync = async (fastify) => {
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

   fastify.post(
      "",
      {
         schema: {
            tags: ["Kemahasiswaan"],
            body: payloadPeringkatAktivitas,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await createService(prisma, request, reply),
   );

   fastify.put(
      "/:id_peringkat_aktivitas",
      {
         schema: {
            tags: ["Kemahasiswaan"],
            params: id_peringkat_aktivitas,
            body: payloadPeringkatAktivitas,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await updateService(prisma, request, reply),
   );

   fastify.delete(
      "/:id_peringkat_aktivitas",
      {
         schema: {
            tags: ["Kemahasiswaan"],
            params: id_peringkat_aktivitas,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await deleteService(prisma, request, reply),
   );

   fastify.get(
      "/:id_peringkat_aktivitas",
      {
         schema: {
            tags: ["Kemahasiswaan"],
            params: id_peringkat_aktivitas,
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getDetailService(prisma, request, reply),
   );
};

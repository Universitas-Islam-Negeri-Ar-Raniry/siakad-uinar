import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { paginationQuerySchema, responseDataTable, responseSubmitSuccess, responseSuccess } from "../../../../common/schema";
import { createService, deleteService, getAllService, getDetailService, updateService } from "./service";
import { id_jenis_dokumen_pendukung, payloadJenisDokumenPendukung } from "./schema";

export const kemahasiswaanAktivitasJenisDokumenPendukungController: FastifyPluginAsync = async (fastify) => {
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
            body: payloadJenisDokumenPendukung,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await createService(prisma, request, reply),
   );

   fastify.put(
      "/:id_jenis_dokumen_pendukung",
      {
         schema: {
            tags: ["Kemahasiswaan"],
            params: id_jenis_dokumen_pendukung,
            body: payloadJenisDokumenPendukung,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await updateService(prisma, request, reply),
   );

   fastify.delete(
      "/:id_jenis_dokumen_pendukung",
      {
         schema: {
            tags: ["Kemahasiswaan"],
            params: id_jenis_dokumen_pendukung,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await deleteService(prisma, request, reply),
   );

   fastify.get(
      "/:id_jenis_dokumen_pendukung",
      {
         schema: {
            tags: ["Kemahasiswaan"],
            params: id_jenis_dokumen_pendukung,
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getDetailService(prisma, request, reply),
   );
};

import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { paginationQuerySchema, responseDataTable, responseSubmitSuccess, responseSuccess } from "../../../../common/schema";
import {
   createService,
   deletePenanggungJawabService,
   deleteService,
   getAllService,
   getDetailService,
   getFilterOptionsService,
   getFormOptionsService,
   updateService,
   uploadDokumenService,
} from "./service";
import { id_aktivitas_prestasi, id_penanggung_jawab_aktivitas, payloadAktivitasPrestasi } from "./schema";

export const kemahasiswaanAktivitasAktivitasDanPrestasiController: FastifyPluginAsync = async (fastify) => {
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
            body: payloadAktivitasPrestasi,
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await createService(prisma, request, reply),
   );

   fastify.put(
      "/:id_aktivitas_prestasi",
      {
         schema: {
            tags: ["Kemahasiswaan"],
            params: id_aktivitas_prestasi,
            body: payloadAktivitasPrestasi,
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await updateService(prisma, request, reply),
   );

   fastify.delete(
      "/:id_aktivitas_prestasi",
      {
         schema: {
            tags: ["Kemahasiswaan"],
            params: id_aktivitas_prestasi,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await deleteService(prisma, request, reply),
   );

   fastify.get(
      "/:id_aktivitas_prestasi",
      {
         schema: {
            tags: ["Kemahasiswaan"],
            params: id_aktivitas_prestasi,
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
      async (request: FastifyRequest, reply: FastifyReply) => await getFilterOptionsService(prisma, request, reply),
   );

   fastify.post(
      "/upload-dokumen",
      {
         schema: {
            tags: ["Kemahasiswaan"],
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await uploadDokumenService(prisma, request, reply),
   );

   fastify.register(
      async (fastify) => {
         fastify.delete(
            "/:id_penanggung_jawab_aktivitas",
            {
               schema: {
                  tags: ["Kemahasiswaan"],
                  params: id_penanggung_jawab_aktivitas,
                  querystring: id_aktivitas_prestasi,
                  response: {
                     200: responseSubmitSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await deletePenanggungJawabService(prisma, request, reply),
         );
      },
      { prefix: "/penanggung-jawab" },
   );
};

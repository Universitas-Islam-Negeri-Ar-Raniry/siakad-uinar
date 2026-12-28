import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { responseDataTable, responseSubmitSuccess, responseSuccess } from "../../../common/schema";
import { aktivitasPrestasiQuerySchema, id_aktivitas_prestasi, payloadAktivitasPrestasi } from "./schema";
import {
   createService,
   deleteService,
   getAllService,
   getDetailService,
   getFormOptionsService,
   updateService,
   uploadDokumenService,
} from "./service";

export const akademikAktivitasDanPrestasiController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;

   fastify.get(
      "",
      {
         schema: {
            tags: ["Akademik"],
            querystring: aktivitasPrestasiQuerySchema,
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
            tags: ["Akademik"],
            body: payloadAktivitasPrestasi,
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await createService(prisma, request, reply),
   );

   fastify.get(
      "/form-options",
      {
         schema: {
            tags: ["Akademik"],
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getFormOptionsService(prisma, request, reply),
   );

   fastify.get(
      "/:id_aktivitas_prestasi",
      {
         schema: {
            tags: ["Akademik"],
            params: id_aktivitas_prestasi,
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getDetailService(prisma, request, reply),
   );

   fastify.put(
      "/:id_aktivitas_prestasi",
      {
         schema: {
            tags: ["Akademik"],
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
            tags: ["Akademik"],
            params: id_aktivitas_prestasi,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await deleteService(prisma, request, reply),
   );

   fastify.post(
      "/:id_aktivitas_prestasi/upload-dokumen",
      {
         schema: {
            tags: ["Akademik"],
            consumes: ["multipart/form-data"],
            params: id_aktivitas_prestasi,
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await uploadDokumenService(prisma, request, reply),
   );
};

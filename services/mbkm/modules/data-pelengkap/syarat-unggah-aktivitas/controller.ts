import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { paginationQuerySchema, responseDataTable, responseSubmitSuccess, responseSuccess } from "../../../common/schema";
import { id_syarat_unggah_aktivitas, payloadSyaratUnggahAktivitas } from "./schema";
import { createService, deleteService, getAllService, getDetailService, getFormOptionsService, updateService } from "./service";

export const dataPelengkapSyaratUnggahAktivitasController: FastifyPluginAsync = async (fastify) => {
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
            body: payloadSyaratUnggahAktivitas,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await createService(prisma, request, reply),
   );

   fastify.put(
      "/:id_syarat_unggah_aktivitas",
      {
         schema: {
            tags: ["Data Pelengkap"],
            params: id_syarat_unggah_aktivitas,
            body: payloadSyaratUnggahAktivitas,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await updateService(prisma, request, reply),
   );

   fastify.delete(
      "/:id_syarat_unggah_aktivitas",
      {
         schema: {
            tags: ["Data Pelengkap"],
            params: id_syarat_unggah_aktivitas,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await deleteService(prisma, request, reply),
   );

   fastify.get(
      "/:id_syarat_unggah_aktivitas",
      {
         schema: {
            tags: ["Data Pelengkap"],
            params: id_syarat_unggah_aktivitas,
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

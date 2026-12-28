import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { responseDataTable, responseSubmitSuccess, responseSuccess } from "../../../../common/schema";
import { id_syarat_seleksi, payloadSyaratSeleksi, querySyaratSeleksi } from "./schema";
import {
   createService,
   deleteService,
   getAllService,
   getDetailService,
   getFormOptionsService,
   updateService,
   uploadTemplateService,
} from "./service";

export const referensiSeleksiSyaratSeleksiController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;

   fastify.get(
      "",
      {
         schema: {
            tags: ["Referensi"],
            querystring: querySyaratSeleksi,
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
            body: payloadSyaratSeleksi,
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await createService(prisma, request, reply),
   );

   fastify.post(
      "/upload-template",
      {
         schema: {
            tags: ["Referensi"],
            consumes: ["multipart/form-data"],
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await uploadTemplateService(prisma, request, reply),
   );

   fastify.put(
      "/:id_syarat_seleksi",
      {
         schema: {
            tags: ["Referensi"],
            params: id_syarat_seleksi,
            body: payloadSyaratSeleksi,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await updateService(prisma, request, reply),
   );

   fastify.delete(
      "/:id_syarat_seleksi",
      {
         schema: {
            tags: ["Referensi"],
            params: id_syarat_seleksi,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await deleteService(prisma, request, reply),
   );

   fastify.get(
      "/:id_syarat_seleksi",
      {
         schema: {
            tags: ["Referensi"],
            params: id_syarat_seleksi,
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
            tags: ["Referensi"],
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getFormOptionsService(prisma, request, reply),
   );
};

import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { responseDataTable, responseLists, responseSubmitSuccess, responseSuccess } from "../../../../common/schema";
import { id_sekolah, payloadSekolah, queryCariKecamatan, querySekolah } from "./schema";
import {
   cariKecamatanService,
   createService,
   deleteService,
   getAllService,
   getDetailService,
   getFormOptionsService,
   updateService,
} from "./service";

export const referensiPendidikanSekolahController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;

   fastify.get(
      "",
      {
         schema: {
            tags: ["Referensi"],
            querystring: querySekolah,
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
            body: payloadSekolah,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await createService(prisma, request, reply),
   );

   fastify.put(
      "/:id_sekolah",
      {
         schema: {
            tags: ["Referensi"],
            params: id_sekolah,
            body: payloadSekolah,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await updateService(prisma, request, reply),
   );

   fastify.delete(
      "/:id_sekolah",
      {
         schema: {
            tags: ["Referensi"],
            params: id_sekolah,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await deleteService(prisma, request, reply),
   );

   fastify.get(
      "/:id_sekolah",
      {
         schema: {
            tags: ["Referensi"],
            params: id_sekolah,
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

   fastify.get(
      "/cari-kecamatan",
      {
         schema: {
            tags: ["Referensi"],
            querystring: queryCariKecamatan,
            response: {
               200: responseLists,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await cariKecamatanService(prisma, request, reply),
   );
};

import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { responseDataTable, responseSubmitSuccess, responseSuccess } from "../../../../common/schema";
import { id_komposisi_seleksi, payloadKomposisiSeleksi, queryKomposisiSeleksi } from "./schema";
import { createService, deleteService, getAllService, getDetailService, updateService } from "./service";

export const referensiSeleksiKomposisiSeleksiController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;

   fastify.get(
      "",
      {
         schema: {
            tags: ["Referensi"],
            querystring: queryKomposisiSeleksi,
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
            body: payloadKomposisiSeleksi,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await createService(prisma, request, reply),
   );

   fastify.put(
      "/:id_komposisi_seleksi",
      {
         schema: {
            tags: ["Referensi"],
            params: id_komposisi_seleksi,
            body: payloadKomposisiSeleksi,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await updateService(prisma, request, reply),
   );

   fastify.delete(
      "/:id_komposisi_seleksi",
      {
         schema: {
            tags: ["Referensi"],
            params: id_komposisi_seleksi,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await deleteService(prisma, request, reply),
   );

   fastify.get(
      "/:id_komposisi_seleksi",
      {
         schema: {
            tags: ["Referensi"],
            params: id_komposisi_seleksi,
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getDetailService(prisma, request, reply),
   );
};

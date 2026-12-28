import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { responseLists, responseSubmitSuccess, responseSuccess } from "../../../common/schema";
import { ajukanKrsService, getDaftarKelasService, getKrsService, hapusKelasService, tambahKelasService } from "./service";

export const akademikPengisianKrsController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;

   fastify.get(
      "",
      {
         schema: {
            tags: ["Akademik"],
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getKrsService(prisma, request, reply),
   );

   fastify.get(
      "/daftar-kelas",
      {
         schema: {
            tags: ["Akademik"],
            response: {
               200: responseLists,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getDaftarKelasService(prisma, request, reply),
   );

   fastify.post(
      "",
      {
         schema: {
            tags: ["Akademik"],
            body: {
               type: "object",
               required: ["id_kelas_kuliah"],
               additionalProperties: false,
               properties: {
                  id_kelas_kuliah: {
                     type: "array",
                     minItems: 1,
                     maxItems: 30,
                     uniqueItems: true,
                     items: { type: "integer", minimum: 1 },
                  },
               },
            },
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await tambahKelasService(prisma, request, reply),
   );

   fastify.put(
      "/ajukan",
      {
         schema: {
            tags: ["Akademik"],
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await ajukanKrsService(prisma, request, reply),
   );

   fastify.delete(
      "/:id_krs_detail",
      {
         schema: {
            tags: ["Akademik"],
            params: {
               type: "object",
               required: ["id_krs_detail"],
               properties: {
                  id_krs_detail: { type: "string", format: "uuid" },
               },
            },
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await hapusKelasService(prisma, request, reply),
   );
};

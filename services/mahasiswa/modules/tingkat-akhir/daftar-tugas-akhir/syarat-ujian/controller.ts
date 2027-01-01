import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { responseSubmitSuccess, responseSuccess } from "../../../../common/schema";
import { paramsSyaratUjian, paramsTugasAkhir } from "./schema";
import { bukaBerkasSyaratService, getSyaratUjianService, unggahSyaratService } from "./service";

export const tingkatAkhirSyaratUjianController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;

   fastify.get(
      "/:id_tugas_akhir/syarat-ujian",
      {
         schema: {
            tags: ["Tingkat Akhir"],
            params: paramsTugasAkhir,
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getSyaratUjianService(prisma, request, reply),
   );

   fastify.post(
      "/:id_tugas_akhir/syarat-ujian/:id_syarat_tugas_akhir",
      {
         schema: {
            tags: ["Tingkat Akhir"],
            consumes: ["multipart/form-data"],
            params: paramsSyaratUjian,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await unggahSyaratService(prisma, request, reply),
   );

   fastify.get(
      "/:id_tugas_akhir/syarat-ujian/:id_syarat_tugas_akhir/berkas",
      {
         schema: {
            tags: ["Tingkat Akhir"],
            params: paramsSyaratUjian,
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await bukaBerkasSyaratService(prisma, request, reply),
   );
};

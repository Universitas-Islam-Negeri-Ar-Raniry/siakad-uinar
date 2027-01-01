import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { responseSubmitSuccess, responseSuccess } from "../../../../common/schema";
import { paramsBimbingan, paramsTugasAkhir } from "./schema";
import {
   bukaLampiranBimbinganService,
   createBimbinganService,
   deleteBimbinganService,
   getAllBimbinganService,
   updateBimbinganService,
} from "./service";

export const tingkatAkhirBimbinganController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;

   fastify.get(
      "/:id_tugas_akhir/bimbingan",
      {
         schema: {
            tags: ["Tingkat Akhir"],
            params: paramsTugasAkhir,
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getAllBimbinganService(prisma, request, reply),
   );

   fastify.post(
      "/:id_tugas_akhir/bimbingan",
      {
         schema: {
            tags: ["Tingkat Akhir"],
            consumes: ["multipart/form-data"],
            params: paramsTugasAkhir,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await createBimbinganService(prisma, request, reply),
   );

   fastify.put(
      "/:id_tugas_akhir/bimbingan/:id_konsultasi_bimbingan_ta",
      {
         schema: {
            tags: ["Tingkat Akhir"],
            consumes: ["multipart/form-data"],
            params: paramsBimbingan,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await updateBimbinganService(prisma, request, reply),
   );

   fastify.delete(
      "/:id_tugas_akhir/bimbingan/:id_konsultasi_bimbingan_ta",
      {
         schema: {
            tags: ["Tingkat Akhir"],
            params: paramsBimbingan,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await deleteBimbinganService(prisma, request, reply),
   );

   fastify.get(
      "/:id_tugas_akhir/bimbingan/:id_konsultasi_bimbingan_ta/lampiran",
      {
         schema: {
            tags: ["Tingkat Akhir"],
            params: paramsBimbingan,
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await bukaLampiranBimbinganService(prisma, request, reply),
   );
};

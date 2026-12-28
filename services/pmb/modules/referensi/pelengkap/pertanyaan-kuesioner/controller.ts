import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { responseDataTable, responseLists, responseSubmitSuccess, responseSuccess } from "../../../../common/schema";
import {
   id_pertanyaan_kuesioner,
   id_pilihan_jawaban,
   payloadPertanyaanKuesioner,
   payloadPilihanJawaban,
   queryPertanyaanKuesioner,
   queryPilihanJawaban,
} from "./schema";
import {
   createPilihanJawabanService,
   createService,
   deletePilihanJawabanService,
   deleteService,
   getAllPilihanJawabanService,
   getAllService,
   getDetailPilihanJawabanService,
   getDetailService,
   updatePilihanJawabanService,
   updateService,
} from "./service";

export const referensiPelengkapPertanyaanKuesionerController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;

   fastify.get(
      "",
      {
         schema: {
            tags: ["Referensi"],
            querystring: queryPertanyaanKuesioner,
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
            body: payloadPertanyaanKuesioner,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await createService(prisma, request, reply),
   );

   fastify.put(
      "/:id_pertanyaan_kuesioner",
      {
         schema: {
            tags: ["Referensi"],
            params: id_pertanyaan_kuesioner,
            body: payloadPertanyaanKuesioner,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await updateService(prisma, request, reply),
   );

   fastify.delete(
      "/:id_pertanyaan_kuesioner",
      {
         schema: {
            tags: ["Referensi"],
            params: id_pertanyaan_kuesioner,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await deleteService(prisma, request, reply),
   );

   fastify.get(
      "/:id_pertanyaan_kuesioner",
      {
         schema: {
            tags: ["Referensi"],
            params: id_pertanyaan_kuesioner,
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getDetailService(prisma, request, reply),
   );

   fastify.register(
      async (fastify) => {
         fastify.get(
            "",
            {
               schema: {
                  tags: ["Referensi"],
                  querystring: queryPilihanJawaban,
                  response: {
                     200: responseLists,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await getAllPilihanJawabanService(prisma, request, reply),
         );

         fastify.post(
            "",
            {
               schema: {
                  tags: ["Referensi"],
                  body: payloadPilihanJawaban,
                  response: {
                     200: responseSubmitSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await createPilihanJawabanService(prisma, request, reply),
         );

         fastify.put(
            "/:id_pilihan_jawaban",
            {
               schema: {
                  tags: ["Referensi"],
                  params: id_pilihan_jawaban,
                  body: payloadPilihanJawaban,
                  response: {
                     200: responseSubmitSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await updatePilihanJawabanService(prisma, request, reply),
         );

         fastify.delete(
            "/:id_pilihan_jawaban",
            {
               schema: {
                  tags: ["Referensi"],
                  params: id_pilihan_jawaban,
                  response: {
                     200: responseSubmitSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await deletePilihanJawabanService(prisma, request, reply),
         );

         fastify.get(
            "/:id_pilihan_jawaban",
            {
               schema: {
                  tags: ["Referensi"],
                  params: id_pilihan_jawaban,
                  response: {
                     200: responseSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await getDetailPilihanJawabanService(prisma, request, reply),
         );
      },
      { prefix: "/jawaban" },
   );
};

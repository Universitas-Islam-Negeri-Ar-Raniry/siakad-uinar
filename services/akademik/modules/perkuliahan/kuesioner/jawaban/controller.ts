import { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { paginationQuerySchema, responseDataTable, responseSubmitSuccess, responseSuccess } from "../../../../common/schema";
import {
   createService,
   deleteService,
   getAllService,
   getDetailService,
   getOptionsFormsService,
   getOptionsService,
   salinDataService,
   updateService,
} from "./service";
import { id_pilihan_jawaban_kuesioner, payloadPilihanJawabanKuesioner, payloadSalinData } from "./schema";

export const perkuliahanKuesionerJawabanController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;

   fastify.get(
      "",
      {
         schema: {
            tags: ["Perkuliahan"],
            querystring: {
               allOf: [paginationQuerySchema],
            },
            response: {
               200: responseDataTable,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getAllService(prisma, request, reply),
   );

   fastify.get(
      "/:id_pilihan_jawaban_kuesioner",
      {
         schema: {
            tags: ["Perkuliahan"],
            params: id_pilihan_jawaban_kuesioner,
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getDetailService(prisma, request, reply),
   );

   fastify.post(
      "",
      {
         schema: {
            tags: ["Perkuliahan"],
            body: payloadPilihanJawabanKuesioner,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await createService(prisma, request, reply),
   );

   fastify.put(
      "/:id_pilihan_jawaban_kuesioner",
      {
         schema: {
            tags: ["Perkuliahan"],
            params: id_pilihan_jawaban_kuesioner,
            body: payloadPilihanJawabanKuesioner,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await updateService(prisma, request, reply),
   );

   fastify.delete(
      "/:id_pilihan_jawaban_kuesioner",
      {
         schema: {
            tags: ["Perkuliahan"],
            params: id_pilihan_jawaban_kuesioner,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await deleteService(prisma, request, reply),
   );

   fastify.get(
      "/options-forms",
      {
         schema: {
            tags: ["Perkuliahan"],
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getOptionsFormsService(prisma, request, reply),
   );

   fastify.get(
      "/options",
      {
         schema: {
            tags: ["Perkuliahan"],
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getOptionsService(prisma, request, reply),
   );

   fastify.post(
      "/salin-data",
      {
         schema: {
            tags: ["Perkuliahan"],
            body: payloadSalinData,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await salinDataService(prisma, request, reply),
   );
};

import { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { paginationQuerySchema, responseDataTable, responseSubmitSuccess, responseSuccess } from "../../../../common/schema";
import { createService, deleteService, getAllService, getDetailService, updateService } from "./service";
import { id_unsur_nilai_tugas_akhir, payloadUnsurNilai } from "./schema";

export const perkuliahanDataTugasAkhirUnsurNilai: FastifyPluginAsync = async (fastify) => {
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
      "/:id_unsur_nilai_tugas_akhir",
      {
         schema: {
            tags: ["Perkuliahan"],
            params: id_unsur_nilai_tugas_akhir,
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
            body: payloadUnsurNilai,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await createService(prisma, request, reply),
   );

   fastify.put(
      "/:id_unsur_nilai_tugas_akhir",
      {
         schema: {
            tags: ["Perkuliahan"],
            params: id_unsur_nilai_tugas_akhir,
            body: payloadUnsurNilai,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await updateService(prisma, request, reply),
   );

   fastify.delete(
      "/:id_unsur_nilai_tugas_akhir",
      {
         schema: {
            tags: ["Perkuliahan"],
            params: id_unsur_nilai_tugas_akhir,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await deleteService(prisma, request, reply),
   );
};

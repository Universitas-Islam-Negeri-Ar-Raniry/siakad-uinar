import { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { paginationQuerySchema, responseDataTable, responseLists, responseSubmitSuccess, responseSuccess } from "../../../../common/schema";
import {
   createDetailTahapService,
   createService,
   createSyaratTugasAkhirService,
   deleteDetailTahapService,
   deleteService,
   deleteSyaratTugasAkhirService,
   getAllDetailTahapService,
   getAllKomposisiNilaiTugasAkhirService,
   getAllService,
   getAllSyaratTugasAkhirService,
   getDetailDetailTahapService,
   getDetailService,
   getDetailSyaratTugasAkhirService,
   getOptionsFormsDetailTahapService,
   getOptionsFormsKomposisiNilaiTugasAkhirService,
   getOptionsFormsService,
   getOptionsFormsSyaratTugasAkhirService,
   getOptionsService,
   submitKomposisiNilaiTugasAkhirService,
   updateDetailTahapService,
   updateSyaratTugasAkhirService,
} from "./service";
import {
   id_aturan_tugas_akhir,
   id_syarat_tugas_akhir,
   id_tahap_aturan_tugas_akhir,
   payloadAturan,
   payloadDetailTahap,
   payloadKomposisiNilai,
   payloadSyaratTugasAkhir,
} from "./schema";

export const perkuliahanDataTugasAkhirAturanController: FastifyPluginAsync = async (fastify) => {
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
      "/:id_aturan_tugas_akhir",
      {
         schema: {
            tags: ["Perkuliahan"],
            params: id_aturan_tugas_akhir,
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getDetailService(prisma, request, reply),
   );

   fastify.delete(
      "/:id_aturan_tugas_akhir",
      {
         schema: {
            tags: ["Perkuliahan"],
            params: id_aturan_tugas_akhir,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await deleteService(prisma, request, reply),
   );

   fastify.post(
      "",
      {
         schema: {
            tags: ["Perkuliahan"],
            body: payloadAturan,
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await createService(prisma, request, reply),
   );

   fastify.register(
      async (fastify) => {
         fastify.get(
            "",
            {
               schema: {
                  tags: ["Perkuliahan"],
                  querystring: id_aturan_tugas_akhir,
                  response: {
                     200: responseLists,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await getAllDetailTahapService(prisma, request, reply),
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
            async (request: FastifyRequest, reply: FastifyReply) => await getOptionsFormsDetailTahapService(prisma, request, reply),
         );

         fastify.post(
            "",
            {
               schema: {
                  tags: ["Perkuliahan"],
                  body: payloadDetailTahap,
                  response: {
                     200: responseSubmitSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await createDetailTahapService(prisma, request, reply),
         );

         fastify.get(
            "/:id_tahap_aturan_tugas_akhir",
            {
               schema: {
                  tags: ["Perkuliahan"],
                  params: id_tahap_aturan_tugas_akhir,
                  response: {
                     200: responseSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await getDetailDetailTahapService(prisma, request, reply),
         );

         fastify.put(
            "/:id_tahap_aturan_tugas_akhir",
            {
               schema: {
                  tags: ["Perkuliahan"],
                  params: id_tahap_aturan_tugas_akhir,
                  body: payloadDetailTahap,
                  response: {
                     200: responseSubmitSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await updateDetailTahapService(prisma, request, reply),
         );

         fastify.delete(
            "/:id_tahap_aturan_tugas_akhir",
            {
               schema: {
                  tags: ["Perkuliahan"],
                  params: id_tahap_aturan_tugas_akhir,
                  response: {
                     200: responseSubmitSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await deleteDetailTahapService(prisma, request, reply),
         );
      },
      {
         prefix: "/detail-tahap",
      },
   );

   fastify.register(
      async (fastify) => {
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
            async (request: FastifyRequest, reply: FastifyReply) => await getOptionsFormsSyaratTugasAkhirService(prisma, request, reply),
         );

         fastify.post(
            "",
            {
               schema: {
                  tags: ["Perkuliahan"],
                  body: payloadSyaratTugasAkhir,
                  response: {
                     200: responseSubmitSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await createSyaratTugasAkhirService(prisma, request, reply),
         );

         fastify.get(
            "",
            {
               schema: {
                  tags: ["Perkuliahan"],
                  querystring: id_tahap_aturan_tugas_akhir,
                  response: {
                     200: responseLists,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await getAllSyaratTugasAkhirService(prisma, request, reply),
         );

         fastify.get(
            "/:id_syarat_tugas_akhir",
            {
               schema: {
                  tags: ["Perkuliahan"],
                  params: id_syarat_tugas_akhir,
                  response: {
                     200: responseSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await getDetailSyaratTugasAkhirService(prisma, request, reply),
         );

         fastify.delete(
            "/:id_syarat_tugas_akhir",
            {
               schema: {
                  tags: ["Perkuliahan"],
                  params: id_syarat_tugas_akhir,
                  response: {
                     200: responseSubmitSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await deleteSyaratTugasAkhirService(prisma, request, reply),
         );

         fastify.put(
            "/:id_syarat_tugas_akhir",
            {
               schema: {
                  tags: ["Perkuliahan"],
                  params: id_syarat_tugas_akhir,
                  body: payloadSyaratTugasAkhir,
                  response: {
                     200: responseSubmitSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await updateSyaratTugasAkhirService(prisma, request, reply),
         );
      },
      {
         prefix: "/syarat-tugas-akhir",
      },
   );

   fastify.register(
      async (fastify) => {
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
            async (request: FastifyRequest, reply: FastifyReply) =>
               await getOptionsFormsKomposisiNilaiTugasAkhirService(prisma, request, reply),
         );

         fastify.post(
            "",
            {
               schema: {
                  tags: ["Perkuliahan"],
                  body: payloadKomposisiNilai,
                  response: {
                     200: responseSubmitSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await submitKomposisiNilaiTugasAkhirService(prisma, request, reply),
         );

         fastify.get(
            "",
            {
               schema: {
                  tags: ["Perkuliahan"],
                  querystring: id_aturan_tugas_akhir,
                  response: {
                     200: responseSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await getAllKomposisiNilaiTugasAkhirService(prisma, request, reply),
         );
      },
      {
         prefix: "/komposisi-nilai-tugas-akhir",
      },
   );
};

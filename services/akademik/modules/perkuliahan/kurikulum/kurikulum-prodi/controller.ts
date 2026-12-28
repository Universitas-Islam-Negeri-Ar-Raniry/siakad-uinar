import { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import {
   createMatakuliahKurikulumService,
   createService,
   deleteMatakuliahKonsentrasiKurikulumService,
   deleteMatakuliahKurikulumService,
   deleteMatakuliahPrasyaratKurikulumService,
   getAllMatakuliahKurikulumService,
   getAllService,
   getDaftarPredikatKelulusanService,
   getDetailMatakuliahKurikulumService,
   getDetailService,
   getOptionsMatakuliahKurikulumService,
   getOptionsService,
   getSevimaKurikulumProdiService,
   getSkalaNilaiService,
   submitMatakuliahKurikulumPrasyaratService,
   submitPredikatKelulusanService,
   updateMatakuliahKurikulumService,
   updateService,
   updateSkalaNilaiKurikulumService,
   updateSkalaNilaiService,
} from "./service";
import {
   paginationQuerySchema,
   paramsIDUuidSchema,
   responseDataTable,
   responseLists,
   responseSubmitSuccess,
   responseSuccess,
} from "../../../../common/schema";
import {
   id_kurikulum_prodi,
   id_matakuliah_kurikulum,
   id_program_studi,
   id_skala_nilai_kurikulum,
   id_tahun_kurikulum,
   payloadPredikatKelulusan,
   schemaBody,
   schemaSubmitMAtakuliahKurikulum,
   schemaSubmitMatakuliahPrasyarat,
   schemaUpdateMatakuliahKurikulum,
   schemaUpdateSkalaNilai,
   submitSchemaSkalaNilaiKurikulum,
} from "./schema";

export const perkuliahanKurikulumKurikulumProdiController: FastifyPluginAsync = async (fastify) => {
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
      "/:id",
      {
         schema: {
            tags: ["Perkuliahan"],
            params: paramsIDUuidSchema,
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
            body: schemaBody,
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await createService(prisma, request, reply),
   );

   fastify.put(
      "/:id",
      {
         schema: {
            tags: ["Perkuliahan"],
            params: paramsIDUuidSchema,
            body: schemaBody,
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await updateService(prisma, request, reply),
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
      "/matakuliah-kurikulum/options",
      {
         schema: {
            tags: ["Perkuliahan"],
            querystring: {
               allOf: [id_program_studi, id_tahun_kurikulum],
            },
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getOptionsMatakuliahKurikulumService(prisma, request, reply),
   );

   fastify.get(
      "/matakuliah-kurikulum",
      {
         schema: {
            tags: ["Perkuliahan"],
            querystring: {
               allOf: [id_kurikulum_prodi, id_program_studi],
            },
            response: {
               200: responseLists,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getAllMatakuliahKurikulumService(prisma, request, reply),
   );

   fastify.get(
      "/matakuliah-kurikulum/:id",
      {
         schema: {
            tags: ["Perkuliahan"],
            params: paramsIDUuidSchema,
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getDetailMatakuliahKurikulumService(prisma, request, reply),
   );

   fastify.post(
      "/matakuliah-kurikulum",
      {
         schema: {
            tags: ["Perkuliahan"],
            body: schemaSubmitMAtakuliahKurikulum,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await createMatakuliahKurikulumService(prisma, request, reply),
   );

   fastify.delete(
      "/matakuliah-kurikulum/:id",
      {
         schema: {
            tags: ["Perkuliahan"],
            params: paramsIDUuidSchema,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await deleteMatakuliahKurikulumService(prisma, request, reply),
   );

   fastify.delete(
      "/matakuliah-kurikulum/prasyarat/:id",
      {
         schema: {
            tags: ["Perkuliahan"],
            querystring: {
               allOf: [id_matakuliah_kurikulum],
            },
            params: paramsIDUuidSchema,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await deleteMatakuliahPrasyaratKurikulumService(prisma, request, reply),
   );

   fastify.delete(
      "/matakuliah-kurikulum/konsentrasi/:id",
      {
         schema: {
            tags: ["Perkuliahan"],
            params: paramsIDUuidSchema,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await deleteMatakuliahKonsentrasiKurikulumService(prisma, request, reply),
   );

   fastify.put(
      "/matakuliah-kurikulum/:id",
      {
         schema: {
            tags: ["Perkuliahan"],
            params: paramsIDUuidSchema,
            body: schemaUpdateMatakuliahKurikulum,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await updateMatakuliahKurikulumService(prisma, request, reply),
   );

   fastify.get(
      "/skala-nilai",
      {
         schema: {
            tags: ["Perkuliahan"],
            querystring: {
               allOf: [id_kurikulum_prodi, id_tahun_kurikulum],
            },
            response: {
               200: responseLists,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getSkalaNilaiService(prisma, request, reply),
   );

   fastify.put(
      "/skala-nilai/:id_skala_nilai_kurikulum",
      {
         schema: {
            tags: ["Perkuliahan"],
            params: id_skala_nilai_kurikulum,
            body: submitSchemaSkalaNilaiKurikulum,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await updateSkalaNilaiKurikulumService(prisma, request, reply),
   );

   fastify.post(
      "/skala-nilai",
      {
         schema: {
            tags: ["Perkuliahan"],
            body: schemaUpdateSkalaNilai,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await updateSkalaNilaiService(prisma, request, reply),
   );

   fastify.get(
      "/sevima/kurikulum-prodi",
      {
         schema: {
            tags: ["Perkuliahan"],
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getSevimaKurikulumProdiService(prisma, request, reply),
   );

   fastify.post(
      "/matakuliah-kurikulum/prasyarat",
      {
         schema: {
            tags: ["Perkuliahan"],
            body: schemaSubmitMatakuliahPrasyarat,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await submitMatakuliahKurikulumPrasyaratService(prisma, request, reply),
   );

   fastify.get(
      "/predikat-kelulusan",
      {
         schema: {
            tags: ["Perkuliahan"],
            querystring: id_kurikulum_prodi,
            response: {
               200: responseLists,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getDaftarPredikatKelulusanService(prisma, request, reply),
   );

   fastify.post(
      "/predikat-kelulusan",
      {
         schema: {
            tags: ["Perkuliahan"],
            body: payloadPredikatKelulusan,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await submitPredikatKelulusanService(prisma, request, reply),
   );
};

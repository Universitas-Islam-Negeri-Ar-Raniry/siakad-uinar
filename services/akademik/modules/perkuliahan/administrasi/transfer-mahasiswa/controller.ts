import { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { paginationQuerySchema, responseDataTable, responseLists, responseSubmitSuccess, responseSuccess } from "../../../../common/schema";
import {
   cariMahasiswaService,
   deleteMatakuliahKonversiService,
   getAllService,
   getDetailTransferMahasiswaService,
   getOptionsDetailTransferMahasiswaService,
   getOptionsFormsService,
   submitMatakuliahKonversiService,
   submitTransferMahasiswaService,
} from "./service";
import {
   id_matakuliah_konversi,
   id_program_studi,
   id_riwayat_pendidikan,
   id_tahun_kurikulum,
   keyword,
   payloadSubmitMatakuliahKonversi,
   payloadTransferMahasiswa,
} from "./schema";

export const perkuliahanAdministrasiTransferMahasiswaRepository: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;

   fastify.get(
      "",
      {
         schema: {
            tags: ["Perkuliahan"],
            querystring: paginationQuerySchema,
            response: {
               200: responseDataTable,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getAllService(prisma, request, reply),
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
      "/cari-mahasiswa",
      {
         schema: {
            tags: ["Perkuliahan"],
            querystring: keyword,
            response: {
               200: responseLists,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await cariMahasiswaService(prisma, request, reply),
   );

   fastify.post(
      "",
      {
         schema: {
            tags: ["Perkuliahan"],
            body: payloadTransferMahasiswa,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await submitTransferMahasiswaService(prisma, request, reply),
   );

   fastify.get(
      "/options-forms-detail",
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
      async (request: FastifyRequest, reply: FastifyReply) => await getOptionsDetailTransferMahasiswaService(prisma, request, reply),
   );

   fastify.get(
      "/:id_riwayat_pendidikan",
      {
         schema: {
            tags: ["Perkuliahan"],
            params: id_riwayat_pendidikan,
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getDetailTransferMahasiswaService(prisma, request, reply),
   );

   fastify.post(
      "/submit-matakuliah-konversi",
      {
         schema: {
            tags: ["Perkuliahan"],
            body: payloadSubmitMatakuliahKonversi,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await submitMatakuliahKonversiService(prisma, request, reply),
   );

   fastify.delete(
      "/matakuliah-konversi/:id_matakuliah_konversi",
      {
         schema: {
            tags: ["Perkuliahan"],
            params: id_matakuliah_konversi,
            querystring: id_riwayat_pendidikan,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await deleteMatakuliahKonversiService(prisma, request, reply),
   );
};

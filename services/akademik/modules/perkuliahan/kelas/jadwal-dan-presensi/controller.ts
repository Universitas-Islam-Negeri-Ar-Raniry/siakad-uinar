import { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { paginationQuerySchema, responseDataTable, responseSubmitSuccess, responseSuccess } from "../../../../common/schema";
import { getAllService, getDetailService, getFormOptionsService, getOptionsListService, submitPresensiMahasiswaService } from "./service";
import { id_kelas_kuliah_jadwal, id_program_studi, payloadPresensiMahasiswa, tanggal } from "./schema";

export const perkuliahanKelasJadwalDanPresensiController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;

   fastify.get(
      "",
      {
         schema: {
            tags: ["Perkuliahan"],
            querystring: {
               anyOf: [paginationQuerySchema, tanggal, id_program_studi],
            },
            response: {
               200: responseDataTable,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getAllService(prisma, request, reply),
   );

   fastify.get(
      "/list-options",
      {
         schema: {
            tags: ["Perkuliahan"],
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getOptionsListService(prisma, request, reply),
   );

   fastify.get(
      "/:id_kelas_kuliah_jadwal",
      {
         schema: {
            tags: ["Perkuliahan"],
            params: id_kelas_kuliah_jadwal,
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getDetailService(prisma, request, reply),
   );

   fastify.get(
      "/form-options",
      {
         schema: {
            tags: ["Perkuliahan"],
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getFormOptionsService(prisma, request, reply),
   );

   fastify.post(
      "/presensi-mahasiswa",
      {
         schema: {
            tags: ["Perkuliahan"],
            body: payloadPresensiMahasiswa,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await submitPresensiMahasiswaService(prisma, request, reply),
   );
};

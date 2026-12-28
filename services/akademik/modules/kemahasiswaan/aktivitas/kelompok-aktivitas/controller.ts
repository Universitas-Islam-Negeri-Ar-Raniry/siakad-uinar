import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { paginationQuerySchema, responseDataTable, responseSubmitSuccess, responseSuccess } from "../../../../common/schema";
import { createService, deleteService, getAllService, getDetailService, getFormOptionsService, updateService } from "./service";
import { id_kelompok_aktivitas_mahasiswa, payloadKelompokAktivitasMahasiswa } from "./schema";

export const kemahasiswaanAktivitasKelompokAktivitasController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;

   fastify.get(
      "",
      {
         schema: {
            tags: ["Kemahasiswaan"],
            querystring: paginationQuerySchema,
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
            tags: ["Kemahasiswaan"],
            body: payloadKelompokAktivitasMahasiswa,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await createService(prisma, request, reply),
   );

   fastify.put(
      "/:id_kelompok_aktivitas_mahasiswa",
      {
         schema: {
            tags: ["Kemahasiswaan"],
            params: id_kelompok_aktivitas_mahasiswa,
            body: payloadKelompokAktivitasMahasiswa,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await updateService(prisma, request, reply),
   );

   fastify.delete(
      "/:id_kelompok_aktivitas_mahasiswa",
      {
         schema: {
            tags: ["Kemahasiswaan"],
            params: id_kelompok_aktivitas_mahasiswa,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await deleteService(prisma, request, reply),
   );

   fastify.get(
      "/:id_kelompok_aktivitas_mahasiswa",
      {
         schema: {
            tags: ["Kemahasiswaan"],
            params: id_kelompok_aktivitas_mahasiswa,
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
            tags: ["Kemahasiswaan"],
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getFormOptionsService(prisma, request, reply),
   );
};

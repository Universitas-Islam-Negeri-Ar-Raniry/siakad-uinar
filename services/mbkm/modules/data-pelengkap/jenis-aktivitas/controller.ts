import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { paginationQuerySchema, responseDataTable, responseSubmitSuccess, responseSuccess } from "../../../common/schema";
import { id_jenis_aktivitas, payloadJenisAktivitas } from "./schema";
import { getAllService, getDetailService, updateService } from "./service";

export const dataPelengkapJenisAktivitasController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;

   fastify.get(
      "",
      {
         schema: {
            tags: ["Data Pelengkap"],
            querystring: paginationQuerySchema,
            response: {
               200: responseDataTable,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getAllService(prisma, request, reply),
   );

   fastify.put(
      "/:id_jenis_aktivitas",
      {
         schema: {
            tags: ["Data Pelengkap"],
            params: id_jenis_aktivitas,
            body: payloadJenisAktivitas,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await updateService(prisma, request, reply),
   );

   fastify.get(
      "/:id_jenis_aktivitas",
      {
         schema: {
            tags: ["Data Pelengkap"],
            params: id_jenis_aktivitas,
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getDetailService(prisma, request, reply),
   );
};

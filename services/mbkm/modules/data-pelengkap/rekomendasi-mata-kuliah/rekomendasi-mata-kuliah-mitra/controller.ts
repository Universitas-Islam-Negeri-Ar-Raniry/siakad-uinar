import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { responseDataTable, responseSubmitSuccess, responseSuccess } from "../../../../common/schema";
import {
   id_kurikulum_mitra,
   kurikulumMitraQuerySchema,
   payloadCreateKurikulumMitra,
   payloadKurikulumMitra,
   queryFormOptionsKurikulumMitra,
} from "./schema";
import { createService, deleteService, getAllService, getDetailService, getFormOptionsService, updateService } from "./service";

export const dataPelengkapRekomendasiMataKuliahRekomendasiMataKuliahMitraController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;

   fastify.get(
      "",
      {
         schema: {
            tags: ["Data Pelengkap"],
            querystring: kurikulumMitraQuerySchema,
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
            tags: ["Data Pelengkap"],
            body: payloadCreateKurikulumMitra,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await createService(prisma, request, reply),
   );

   fastify.put(
      "/:id_kurikulum_mitra",
      {
         schema: {
            tags: ["Data Pelengkap"],
            params: id_kurikulum_mitra,
            body: payloadKurikulumMitra,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await updateService(prisma, request, reply),
   );

   fastify.delete(
      "/:id_kurikulum_mitra",
      {
         schema: {
            tags: ["Data Pelengkap"],
            params: id_kurikulum_mitra,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await deleteService(prisma, request, reply),
   );

   fastify.get(
      "/:id_kurikulum_mitra",
      {
         schema: {
            tags: ["Data Pelengkap"],
            params: id_kurikulum_mitra,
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
            tags: ["Data Pelengkap"],
            querystring: queryFormOptionsKurikulumMitra,
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getFormOptionsService(prisma, request, reply),
   );
};

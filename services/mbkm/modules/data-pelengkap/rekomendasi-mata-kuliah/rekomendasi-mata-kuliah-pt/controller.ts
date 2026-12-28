import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { responseDataTable, responseLists, responseSubmitSuccess, responseSuccess } from "../../../../common/schema";
import {
   cariPerguruanTinggiQuerySchema,
   id_kurikulum_mbkm_pt,
   kurikulumMbkmPtQuerySchema,
   payloadCreateKurikulumMbkmPt,
   payloadKurikulumMbkmPt,
   queryFormOptionsKurikulumMbkmPt,
} from "./schema";
import {
   cariPerguruanTinggiService,
   createService,
   deleteService,
   getAllService,
   getDetailService,
   getFormOptionsService,
   updateService,
} from "./service";

export const dataPelengkapRekomendasiMataKuliahRekomendasiMataKuliahPtController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;

   fastify.get(
      "",
      {
         schema: {
            tags: ["Data Pelengkap"],
            querystring: kurikulumMbkmPtQuerySchema,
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
            body: payloadCreateKurikulumMbkmPt,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await createService(prisma, request, reply),
   );

   fastify.put(
      "/:id_kurikulum_mbkm_pt",
      {
         schema: {
            tags: ["Data Pelengkap"],
            params: id_kurikulum_mbkm_pt,
            body: payloadKurikulumMbkmPt,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await updateService(prisma, request, reply),
   );

   fastify.delete(
      "/:id_kurikulum_mbkm_pt",
      {
         schema: {
            tags: ["Data Pelengkap"],
            params: id_kurikulum_mbkm_pt,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await deleteService(prisma, request, reply),
   );

   fastify.get(
      "/:id_kurikulum_mbkm_pt",
      {
         schema: {
            tags: ["Data Pelengkap"],
            params: id_kurikulum_mbkm_pt,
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
            querystring: queryFormOptionsKurikulumMbkmPt,
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getFormOptionsService(prisma, request, reply),
   );

   fastify.get(
      "/cari-perguruan-tinggi",
      {
         schema: {
            tags: ["Data Pelengkap"],
            querystring: cariPerguruanTinggiQuerySchema,
            response: {
               200: responseLists,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await cariPerguruanTinggiService(prisma, request, reply),
   );
};

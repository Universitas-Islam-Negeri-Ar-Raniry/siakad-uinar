import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { responseDataTable, responseSubmitSuccess, responseSuccess } from "../../../common/schema";
import {
   id_lowongan_mbkm,
   id_pembimbing_mbkm,
   lowonganMbkmQuerySchema,
   payloadLowonganMbkm,
   payloadPembimbingMbkm,
   pembimbingMbkmQuerySchema,
} from "./schema";
import {
   createPembimbingService,
   createService,
   deletePembimbingService,
   deleteService,
   getAllPembimbingService,
   getAllService,
   getDetailPembimbingService,
   getDetailService,
   getFormOptionsService,
   updatePembimbingService,
   updateService,
} from "./service";

export const penawaranMbkmLowonganController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;

   fastify.get(
      "",
      {
         schema: {
            tags: ["Penawaran MBKM"],
            querystring: lowonganMbkmQuerySchema,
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
            tags: ["Penawaran MBKM"],
            body: payloadLowonganMbkm,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await createService(prisma, request, reply),
   );

   fastify.get(
      "/form-options",
      {
         schema: {
            tags: ["Penawaran MBKM"],
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getFormOptionsService(prisma, request, reply),
   );

   fastify.put(
      "/:id_lowongan_mbkm",
      {
         schema: {
            tags: ["Penawaran MBKM"],
            params: id_lowongan_mbkm,
            body: payloadLowonganMbkm,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await updateService(prisma, request, reply),
   );

   fastify.delete(
      "/:id_lowongan_mbkm",
      {
         schema: {
            tags: ["Penawaran MBKM"],
            params: id_lowongan_mbkm,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await deleteService(prisma, request, reply),
   );

   fastify.get(
      "/:id_lowongan_mbkm",
      {
         schema: {
            tags: ["Penawaran MBKM"],
            params: id_lowongan_mbkm,
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getDetailService(prisma, request, reply),
   );

   fastify.register(
      async (fastify) => {
         fastify.get(
            "",
            {
               schema: {
                  tags: ["Penawaran MBKM"],
                  querystring: pembimbingMbkmQuerySchema,
                  response: {
                     200: responseDataTable,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await getAllPembimbingService(prisma, request, reply),
         );

         fastify.post(
            "",
            {
               schema: {
                  tags: ["Penawaran MBKM"],
                  body: payloadPembimbingMbkm,
                  response: {
                     200: responseSubmitSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await createPembimbingService(prisma, request, reply),
         );

         fastify.put(
            "/:id_pembimbing_mbkm",
            {
               schema: {
                  tags: ["Penawaran MBKM"],
                  params: id_pembimbing_mbkm,
                  body: payloadPembimbingMbkm,
                  response: {
                     200: responseSubmitSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await updatePembimbingService(prisma, request, reply),
         );

         fastify.delete(
            "/:id_pembimbing_mbkm",
            {
               schema: {
                  tags: ["Penawaran MBKM"],
                  params: id_pembimbing_mbkm,
                  response: {
                     200: responseSubmitSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await deletePembimbingService(prisma, request, reply),
         );

         fastify.get(
            "/:id_pembimbing_mbkm",
            {
               schema: {
                  tags: ["Penawaran MBKM"],
                  params: id_pembimbing_mbkm,
                  response: {
                     200: responseSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await getDetailPembimbingService(prisma, request, reply),
         );
      },
      {
         prefix: "/pembimbing",
      },
   );
};

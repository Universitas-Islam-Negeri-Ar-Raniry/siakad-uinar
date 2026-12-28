import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { responseSubmitSuccess, responseSuccess } from "../../../../common/schema";
import { id_perguruan_tinggi, payloadPerguruanTinggi } from "./schema";
import { getDetailService, getFormOptionsService, uploadSertifikatService, upsertService } from "./service";

export const dataPelengkapPerguruanTinggiDataPerguruanTinggiController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;

   // get detail data
   fastify.get(
      "/:id_perguruan_tinggi",
      {
         schema: {
            tags: ["Data Pelengkap"],
            params: id_perguruan_tinggi,
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getDetailService(prisma, request, reply),
   );

   // upsert data
   fastify.put(
      "/:id_perguruan_tinggi",
      {
         schema: {
            tags: ["Data Pelengkap"],
            params: id_perguruan_tinggi,
            body: payloadPerguruanTinggi,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await upsertService(prisma, request, reply),
   );

   fastify.get(
      "/form-options",
      {
         schema: {
            tags: ["Data Pelengkap"],
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getFormOptionsService(prisma, request, reply),
   );

   fastify.post(
      "/upload-sertifikat",
      {
         schema: {
            tags: ["Data Pelengkap"],
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await uploadSertifikatService(prisma, request, reply),
   );
};

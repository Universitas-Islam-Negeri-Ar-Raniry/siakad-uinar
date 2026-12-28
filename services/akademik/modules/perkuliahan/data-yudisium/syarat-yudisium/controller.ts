import { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { paginationQuerySchema, responseDataTable, responseSubmitSuccess, responseSuccess } from "../../../../common/schema";
import { createService, deleteService, getAllService, getDetailService, updateService } from "./service";
import { id_syarat_yudisium, payloadSyaratYudisium } from "./schema";

export const perkuliahanDataYudisiumSyaratYudisiumController: FastifyPluginAsync = async (fastify) => {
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
      "/:id_syarat_yudisium",
      {
         schema: {
            tags: ["Perkuliahan"],
            params: id_syarat_yudisium,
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
            body: payloadSyaratYudisium,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await createService(prisma, request, reply),
   );

   fastify.put(
      "/:id_syarat_yudisium",
      {
         schema: {
            tags: ["Perkuliahan"],
            params: id_syarat_yudisium,
            body: payloadSyaratYudisium,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await updateService(prisma, request, reply),
   );

   fastify.delete(
      "/:id_syarat_yudisium",
      {
         schema: {
            tags: ["Perkuliahan"],
            params: id_syarat_yudisium,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await deleteService(prisma, request, reply),
   );
};

import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { paginationQuerySchema, responseDataTable, responseSubmitSuccess, responseSuccess } from "../../../../common/schema";
import { id_program_studi, paramsIdUuid, schemaBody } from "./schema";
import { createService, deleteService, getAllService, getDetailService, getOptionsService, updateService } from "./service";

export const dataPelengkapPerguruanTinggiProgramStudiController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;

   // get all data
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
      async (request: FastifyRequest, reply: FastifyReply) => {
         return await getAllService(prisma, request, reply);
      },
   );

   // get options data
   fastify.get(
      "/options",
      {
         schema: {
            tags: ["Data Pelengkap"],
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => {
         return await getOptionsService(prisma, reply);
      },
   );

   // get detail data
   fastify.get(
      "/:id_program_studi",
      {
         schema: {
            tags: ["Data Pelengkap"],
            params: id_program_studi,
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => {
         return await getDetailService(prisma, request, reply);
      },
   );

   // create data
   fastify.post(
      "",
      {
         schema: {
            tags: ["Data Pelengkap"],
            body: schemaBody,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => {
         return await createService(prisma, request, reply);
      },
   );

   // update data
   fastify.put(
      "/:id_program_studi",
      {
         schema: {
            tags: ["Data Pelengkap"],
            params: id_program_studi,
            body: schemaBody,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => {
         return await updateService(prisma, request, reply);
      },
   );

   // delete data
   fastify.delete(
      "/:id",
      {
         schema: {
            tags: ["Data Pelengkap"],
            params: paramsIdUuid,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => {
         return await deleteService(prisma, request, reply);
      },
   );
};

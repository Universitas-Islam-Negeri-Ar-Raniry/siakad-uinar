import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { responseDataTable, responseSubmitSuccess, responseSuccess } from "../../../common/schema";
import { id_program_studi_pendaftaran, payloadProgramStudi, queryProgramStudi } from "./schema";
import { deleteService, getAllService, getFormOptionsService, updateService } from "./service";

export const pengaturanProgramStudiController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;

   fastify.get(
      "",
      {
         schema: {
            tags: ["Pengaturan"],
            querystring: queryProgramStudi,
            response: {
               200: responseDataTable,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getAllService(prisma, request, reply),
   );

   fastify.get(
      "/form-options",
      {
         schema: {
            tags: ["Pengaturan"],
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getFormOptionsService(prisma, request, reply),
   );

   fastify.put(
      "/:id_program_studi_pendaftaran",
      {
         schema: {
            tags: ["Pengaturan"],
            params: id_program_studi_pendaftaran,
            body: payloadProgramStudi,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await updateService(prisma, request, reply),
   );

   fastify.delete(
      "/:id_program_studi_pendaftaran",
      {
         schema: {
            tags: ["Pengaturan"],
            params: id_program_studi_pendaftaran,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await deleteService(prisma, request, reply),
   );
};

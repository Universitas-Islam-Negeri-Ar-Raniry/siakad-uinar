import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { getOptionsService, getPeringkatKTWProdiService, getRingkasanKTWService } from "./service";
import { angkatan, id_fakultas, id_program_studi, jenjang } from "./schema";

export const berandaController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;

   fastify.get(
      "/ringkasan-ktw",
      {
         schema: {
            tags: ["Beranda"],
            querystring: {
               allOf: [angkatan, id_fakultas, id_program_studi, jenjang],
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getRingkasanKTWService(prisma, request, reply),
   );

   fastify.get(
      "/options",
      {
         schema: {
            tags: ["Beranda"],
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getOptionsService(prisma, request, reply),
   );

   fastify.get(
      "/peringkat-ktw-program-studi",
      {
         schema: {
            tags: ["Beranda"],
            querystring: {
               allOf: [angkatan, jenjang, id_fakultas],
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getPeringkatKTWProdiService(prisma, request, reply),
   );
};

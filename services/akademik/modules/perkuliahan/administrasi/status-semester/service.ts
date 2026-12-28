import { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../../../generated/prisma/client";
import { getDaftarStatusSemesterRepository, getOptionsRepository, getSectionDataRepository } from "./repository";
import { remember } from "../../../../helpers/redis/cache";
import { buildCacheKey } from "../../../../helpers/redis/cache-key";
import { sanitizeString } from "../../../../common/helper";

export const getOptionsService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getOptionsRepository(prisma),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const getStatusSemesterService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as { id_periode: number; periode_masuk: number; id_program_studi: string };

   const filter = {
      id_periode: Number(query.id_periode),
      periode_masuk: Number(query.periode_masuk),
      id_program_studi: sanitizeString(query.id_program_studi) ?? "",
   };

   const { section, daftar } = await remember({
      key: buildCacheKey(request),
      callback: async () => {
         const [section, daftar] = await Promise.all([
            getSectionDataRepository(prisma, filter),
            getDaftarStatusSemesterRepository(prisma, filter),
         ]);

         return {
            section,
            daftar,
         };
      },
   });

   return reply.send({
      success: true,
      data: { section, daftar },
   });
};

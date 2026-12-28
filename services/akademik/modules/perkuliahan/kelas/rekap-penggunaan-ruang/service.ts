import { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../../../generated/prisma/client";
import { querystring } from "../../../../common/querystring";
import { getAllRepository, getOptionsRepository, getPeriodeAktifRepository } from "./repository";
import { sanitizeString } from "../../../../common/helper";
import { remember } from "../../../../helpers/redis/cache";
import { buildCacheKey } from "../../../../helpers/redis/cache-key";

export const getAllService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as Omit<querystring, "id_program_studi"> & {
      id_periode: number;
      id_fakultas: string;
      id_program_studi: string;
   };

   const periode = await getPeriodeAktifRepository(prisma);
   const id_periode = query.id_periode ? Number(query.id_periode) : Number(periode?.id_periode);

   const filter = {
      ...query,
      id_periode,
      search: sanitizeString(query.search) ?? "",
      id_fakultas: sanitizeString(query.id_fakultas) || undefined,
      id_program_studi: sanitizeString(query.id_program_studi) ?? "",
   };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getAllRepository(prisma, filter),
   });

   return reply.send({
      success: true,
      ...data,
   });
};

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

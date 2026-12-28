import { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../../../generated/prisma/client";
import { querystring } from "../../../../common/querystring";
import { forgetByRequest, remember } from "../../../../helpers/redis/cache";
import { buildCacheKey } from "../../../../helpers/redis/cache-key";
import { getAllRepository, getDetailRepository, getOptionsRepository, getPeriodeAktifRepository } from "./repository";
import { sanitizeString } from "../../../../common/helper";
import { FilterParams } from "./schema";

export const getAllService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as querystring & FilterParams;

   const periode = await getPeriodeAktifRepository(prisma);
   const id_periode = Number(periode?.id_periode);

   const filter = {
      take: Number(query.limit),
      skip: Number(query.page) * Number(query.limit),
      search: sanitizeString(query.search) ?? "",
      id_periode: query.id_periode ? Number(query.id_periode) : id_periode,
      id_status_mahasiswa: sanitizeString(query.id_status_mahasiswa) ?? "",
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

export const getDetailService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_status_semester: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDetailRepository(prisma, params.id_status_semester),
   });

   await forgetByRequest(request);

   return reply.send({
      success: true,
      data,
   });
};

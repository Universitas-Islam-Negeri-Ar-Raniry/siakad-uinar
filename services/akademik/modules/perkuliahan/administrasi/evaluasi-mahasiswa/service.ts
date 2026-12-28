import { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../../../generated/prisma/client";
import { querystring } from "../../../../common/querystring";
import { getAllRepository, getOptionsRepository } from "./repository";
import { remember } from "../../../../helpers/redis/cache";
import { buildCacheKey } from "../../../../helpers/redis/cache-key";
import { GetAllFilter, StatusEnum } from "./schema";
import { sanitizeString } from "../../../../common/helper";

export const getAllService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as querystring & GetAllFilter;

   const take = Number(query.limit);
   const filter = {
      ...query,
      take,
      skip: take * Number(query.page),
      id_periode_masuk: Number(query.id_periode_masuk) || 0,
      id_prodi: sanitizeString(query.id_prodi) ?? "",
      id_fakultas: query.id_fakultas || undefined,
      search: sanitizeString(query.search) ?? "",
      status: (sanitizeString(query.status) ?? "") as StatusEnum,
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

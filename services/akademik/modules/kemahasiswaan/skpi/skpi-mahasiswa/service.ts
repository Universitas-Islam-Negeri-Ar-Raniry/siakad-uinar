import { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../../../generated/prisma/client";
import { querystring } from "../../../../common/querystring";
import { getAllRepository, getDetailPerguruanTinggi, getDetailRepository, getFilterRepository } from "./repository";
import { remember } from "../../../../helpers/redis/cache";
import { buildCacheKey } from "../../../../helpers/redis/cache-key";

export const getAllService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as querystring;

   const take = Number(query.take) || 25;
   const filter = {
      ...query,
      take,
      skip: take * Number(query.page),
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

export const getFilterService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getFilterRepository(prisma),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const getDetailService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_riwayat_pendidikan: string };

   // const data = await remember({
   //    key: buildCacheKey(request),
   //    callback: async () => await getDetailRepository(prisma, params.id_riwayat_pendidikan),
   // });

   const [riwayatPendidikan, perguruanTinggi] = await Promise.all([
      getDetailRepository(prisma, params.id_riwayat_pendidikan),
      getDetailPerguruanTinggi(prisma),
   ]);

   return reply.send({
      success: true,
      data: {
         ...riwayatPendidikan,
         pt: perguruanTinggi,
      },
   });
};

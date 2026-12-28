import type { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../../generated/prisma/client";
import type { querystring } from "../../../common/schema";
import { remember } from "../../../helpers/redis/cache";
import { buildCacheKey } from "../../../helpers/redis/cache-key";
import { eksporSyaratSeleksi } from "../../kelulusan/excel";
import { filterDariQuery, TTL_SYARAT, type QuerySyarat } from "./aturan";
import { getAllRepository, getBarisEksporRepository, getRingkasanRepository } from "./repository";

export const getAllService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as querystring & QuerySyarat;

   const take = Number(query.limit) || 25;
   const filter = { ...filterDariQuery(query), take, skip: take * (Number(query.page) || 0) };

   const data = await remember({
      key: buildCacheKey(request),
      ttl: TTL_SYARAT,
      callback: async () => await getAllRepository(prisma, filter),
   });

   return reply.send({ success: true, ...data });
};

export const getRingkasanService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const filter = filterDariQuery(request.query as QuerySyarat);

   const data = await remember({
      key: buildCacheKey(request),
      ttl: TTL_SYARAT,
      callback: async () => await getRingkasanRepository(prisma, filter),
   });

   return reply.send({ success: true, data });
};

export const eksporService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const baris = await getBarisEksporRepository(prisma, filterDariQuery(request.query as QuerySyarat));
   const buffer = await eksporSyaratSeleksi("Syarat Seleksi", baris);
   return reply
      .header("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")
      .header("Content-Disposition", 'attachment; filename="syarat-seleksi.xlsx"')
      .header("Cache-Control", "private, no-store")
      .send(buffer);
};

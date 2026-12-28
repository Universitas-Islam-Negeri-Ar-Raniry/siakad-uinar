import type { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../../generated/prisma/client";
import type { querystring } from "../../../common/schema";
import { remember } from "../../../helpers/redis/cache";
import { buildCacheKey } from "../../../helpers/redis/cache-key";
import { filterDariQuery, ringkasPengisian, saringDanPotong, TTL_PENGISIAN, type QueryPengisian } from "./aturan";
import { getBarisRepository } from "./repository";

export const getAllService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as querystring & QueryPengisian;
   const { status, ...filter } = filterDariQuery(query);

   const take = Number(query.limit) || 25;
   const halaman = { take, skip: take * (Number(query.page) || 0) };

   const data = await remember({
      key: buildCacheKey(request),
      ttl: TTL_PENGISIAN,
      callback: async () => saringDanPotong(await getBarisRepository(prisma, filter), status, halaman),
   });

   return reply.send({ success: true, ...data });
};

/** Jumlah jadwal per status untuk cakupan periode, jenis program, dan tahapan (tanpa status dan cari). */
export const getRingkasanService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const { status: _status, search: _search, ...filter } = filterDariQuery(request.query as QueryPengisian);

   const data = await remember({
      key: buildCacheKey(request),
      ttl: TTL_PENGISIAN,
      callback: async () => ringkasPengisian((await getBarisRepository(prisma, filter)).map((r) => r.progres.status)),
   });

   return reply.send({ success: true, data });
};

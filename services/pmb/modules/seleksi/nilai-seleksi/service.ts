import type { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../../generated/prisma/client";
import type { querystring } from "../../../common/schema";
import { remember } from "../../../helpers/redis/cache";
import { buildCacheKey } from "../../../helpers/redis/cache-key";
import { eksporNilaiSeleksi } from "../../kelulusan/excel";
import { getFormOptionsRepository } from "../../kelulusan/registrasi-ulang/repository";
import { filterDariQuery, TTL_NILAI, type QueryNilai } from "./aturan";
import { getAllRepository, getBarisEksporRepository, getRingkasanRepository } from "./repository";

const TTL_FORM_OPTIONS = 60;

export const getAllService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as querystring & QueryNilai;

   const take = Number(query.limit) || 25;
   const filter = { ...filterDariQuery(query), take, skip: take * (Number(query.page) || 0) };

   const data = await remember({
      key: buildCacheKey(request),
      ttl: TTL_NILAI,
      callback: async () => await getAllRepository(prisma, filter),
   });

   return reply.send({ success: true, ...data });
};

export const getRingkasanService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const filter = filterDariQuery(request.query as QueryNilai);

   const data = await remember({
      key: buildCacheKey(request),
      ttl: TTL_NILAI,
      callback: async () => await getRingkasanRepository(prisma, filter),
   });

   return reply.send({ success: true, data });
};

/** Opsi periode, jenis program, dan prodi; sama dengan halaman registrasi ulang. */
export const getFormOptionsService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const data = await remember({
      key: buildCacheKey(request),
      ttl: TTL_FORM_OPTIONS,
      callback: async () => await getFormOptionsRepository(prisma),
   });

   return reply.send({ success: true, data });
};

export const eksporService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const { tahapan, baris } = await getBarisEksporRepository(prisma, filterDariQuery(request.query as QueryNilai));
   const buffer = await eksporNilaiSeleksi("Nilai Seleksi", tahapan, baris);
   return reply
      .header("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")
      .header("Content-Disposition", 'attachment; filename="nilai-seleksi.xlsx"')
      .header("Cache-Control", "private, no-store")
      .send(buffer);
};

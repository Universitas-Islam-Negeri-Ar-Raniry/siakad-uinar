import type { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../../generated/prisma/client";
import type { querystring } from "../../../common/schema";
import { forgetByPattern, remember } from "../../../helpers/redis/cache";
import { buildCacheKey } from "../../../helpers/redis/cache-key";
import { eksporKelengkapanSyarat } from "../../kelulusan/excel";
import { filterDariQuery, POLA_CACHE_KELENGKAPAN, TTL_KELENGKAPAN, type QueryKelengkapan } from "./aturan";
import { getAllRepository, getBarisEksporRepository, getRingkasanRepository, ubahDihubungiRepository } from "./repository";

export const getAllService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as querystring & QueryKelengkapan;

   const take = Number(query.limit) || 25;
   const filter = { ...filterDariQuery(query), take, skip: take * (Number(query.page) || 0) };

   const data = await remember({
      key: buildCacheKey(request),
      ttl: TTL_KELENGKAPAN,
      callback: async () => await getAllRepository(prisma, filter),
   });

   return reply.send({ success: true, ...data });
};

export const getRingkasanService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const filter = filterDariQuery(request.query as QueryKelengkapan);

   const data = await remember({
      key: buildCacheKey(request),
      ttl: TTL_KELENGKAPAN,
      callback: async () => await getRingkasanRepository(prisma, filter),
   });

   return reply.send({ success: true, data });
};

export const eksporService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const baris = await getBarisEksporRepository(prisma, filterDariQuery(request.query as QueryKelengkapan));
   const buffer = await eksporKelengkapanSyarat("Kelengkapan Syarat", baris);
   return reply
      .header("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")
      .header("Content-Disposition", 'attachment; filename="kelengkapan-syarat.xlsx"')
      .header("Cache-Control", "private, no-store")
      .send(buffer);
};

export const ubahDihubungiService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const { id_pendaftar } = request.params as { id_pendaftar: string };
   const { sudah_dihubungi } = request.body as { sudah_dihubungi: "IYA" | "TIDAK" };
   if (!(await ubahDihubungiRepository(prisma, id_pendaftar, sudah_dihubungi))) {
      return reply.status(404).send({ success: false, message: "Data pendaftar tidak ditemukan." });
   }
   await forgetByPattern(POLA_CACHE_KELENGKAPAN);
   return reply.send({ success: true, message: sudah_dihubungi === "IYA" ? "Ditandai sudah dihubungi." : "Tanda sudah dihubungi dihapus." });
};

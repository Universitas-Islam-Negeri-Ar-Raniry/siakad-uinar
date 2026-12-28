import { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../../generated/prisma/client";
import { sanitizeString } from "../../../common/helper";
import { querystring } from "../../../common/schema";
import { forgetByPattern, remember } from "../../../helpers/redis/cache";
import { buildCacheKey } from "../../../helpers/redis/cache-key";
import { getAllRepository, getDetailRepository, updateRepository } from "./repository";

const CACHE_PATTERN = "GET:/data-pelengkap/jenis-aktivitas*";

type JenisAktivitasBody = {
   nama: string;
   nama_en?: string | null;
   deskripsi_kegiatan?: string | null;
};

type JenisAktivitasParams = { id_jenis_aktivitas: number };

export const getAllService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as querystring;

   const take = Number(query.limit) || 25;
   const filter = {
      ...query,
      take,
      skip: take * (Number(query.page) || 0),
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

export const updateService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const user_modified = request.user?.preferred_username;
   const body = request.body as JenisAktivitasBody;
   const params = request.params as JenisAktivitasParams;

   await updateRepository(prisma, Number(params.id_jenis_aktivitas), {
      nama: sanitizeString(body.nama) ?? "",
      nama_en: sanitizeString(body.nama_en),
      deskripsi_kegiatan: sanitizeString(body.deskripsi_kegiatan),
      user_modified,
   });
   await forgetByPattern(CACHE_PATTERN);

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

export const getDetailService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as JenisAktivitasParams;

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDetailRepository(prisma, Number(params.id_jenis_aktivitas)),
   });

   return reply.send({
      success: true,
      data,
   });
};

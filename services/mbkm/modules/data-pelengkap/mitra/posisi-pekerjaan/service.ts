import { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../../../generated/prisma/client";
import { PosisiPekerjaanPayload } from "../../../../../types/posisi_pekerjaan";
import { sanitizeString } from "../../../../common/helper";
import { querystring } from "../../../../common/schema";
import { forgetByPattern, remember } from "../../../../helpers/redis/cache";
import { buildCacheKey } from "../../../../helpers/redis/cache-key";
import { createRepository, deleteRepository, getAllRepository, getDetailRepository, updateRepository } from "./repository";

const CACHE_PATTERN = "GET:/data-pelengkap/mitra/posisi-pekerjaan*";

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

export const createService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const user_modified = request.user?.preferred_username;
   const body = request.body as PosisiPekerjaanPayload;

   await createRepository(prisma, {
      nama: sanitizeString(body.nama) ?? "",
      user_modified,
   });
   await forgetByPattern(CACHE_PATTERN);

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
   });
};

export const updateService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const user_modified = request.user?.preferred_username;
   const body = request.body as PosisiPekerjaanPayload;
   const params = request.params as { id_posisi_pekerjaan: string };

   await updateRepository(prisma, params.id_posisi_pekerjaan, {
      nama: sanitizeString(body.nama) ?? "",
      user_modified,
   });
   await forgetByPattern(CACHE_PATTERN);

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

export const deleteService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_posisi_pekerjaan: string };

   await deleteRepository(prisma, params.id_posisi_pekerjaan);
   await forgetByPattern(CACHE_PATTERN);

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

export const getDetailService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_posisi_pekerjaan: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDetailRepository(prisma, params.id_posisi_pekerjaan),
   });

   return reply.send({
      success: true,
      data,
   });
};

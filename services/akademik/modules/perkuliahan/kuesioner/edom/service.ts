import { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../../../generated/prisma/client";
import { querystring } from "../../../../common/querystring";
import { forgetByPattern, forgetByRequest, remember } from "../../../../helpers/redis/cache";
import { buildCacheKey } from "../../../../helpers/redis/cache-key";
import { KategoriEdomPayload } from "../../../../../types/kategori_edom";
import { sanitizeString } from "../../../../common/helper";
import { createRepository, deleteRepository, getAllRepository, getDetailRepository, updateRepository } from "./repository";

export const getAllService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as querystring;

   const filter = {
      take: Number(query.limit),
      skip: Number(query.page) * Number(query.limit),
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

export const getDetailService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_kategori_edom: number };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDetailRepository(prisma, params.id_kategori_edom),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const createService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const username = request.user?.preferred_username;
   const body = request.body as KategoriEdomPayload;

   await createRepository(prisma, {
      nama: sanitizeString(body.nama) ?? "",
      user_modified: username,
   });

   await forgetByRequest(request);

   return reply.send({
      success: true,
      message: "Data berhasil disimpan.",
   });
};

export const updateService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_kategori_edom: number };
   const username = request.user?.preferred_username;
   const body = request.body as KategoriEdomPayload;

   await updateRepository(prisma, params.id_kategori_edom, {
      nama: sanitizeString(body.nama) ?? "",
      user_modified: username,
   });

   await forgetByRequest(request, true);

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

export const deleteService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_kategori_edom: number };

   await deleteRepository(prisma, params.id_kategori_edom);

   await forgetByPattern(`GET:/perkuliahan/kuesioner/edom*`);

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

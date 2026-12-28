import { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../../../generated/prisma/client";
import { querystring } from "../../../../common/querystring";
import { forgetByRequest, remember } from "../../../../helpers/redis/cache";
import { buildCacheKey } from "../../../../helpers/redis/cache-key";
import { createRepository, deleteRepository, getAllRepository, getDetailRepository, updateRepository } from "./repository";
import { SyaratYudisium } from "../../../../../types/syarat_yudisium";
import { sanitizeString } from "../../../../common/helper";
import { IyaTidak } from "../../../../../types/iya_tidak";

export const getAllService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as querystring;

   const filter = {
      ...query,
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
   const params = request.params as { id_syarat_yudisium: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDetailRepository(prisma, params.id_syarat_yudisium),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const createService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const username = request.user?.preferred_username;
   const body = request.body as SyaratYudisium;

   await createRepository(prisma, {
      nama: sanitizeString(body.nama) ?? "",
      keterangan: sanitizeString(body.keterangan) ?? "",
      aktif: body.aktif as IyaTidak,
      user_modified: username,
   } as SyaratYudisium);

   await forgetByRequest(request);

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
   });
};

export const updateService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_syarat_yudisium: string };
   const username = request.user?.preferred_username;
   const body = request.body as SyaratYudisium;

   await updateRepository(prisma, params.id_syarat_yudisium, {
      nama: sanitizeString(body.nama) ?? "",
      keterangan: sanitizeString(body.keterangan) ?? "",
      aktif: body.aktif as IyaTidak,
      user_modified: username,
   } as SyaratYudisium);

   await forgetByRequest(request, true);

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

export const deleteService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_syarat_yudisium: string };

   await deleteRepository(prisma, params.id_syarat_yudisium);

   await forgetByRequest(request, true);

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

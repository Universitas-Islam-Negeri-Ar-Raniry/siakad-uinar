import { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../../../generated/prisma/client";
import { querystring } from "../../../../common/schema";
import { forgetByRequest, remember } from "../../../../helpers/redis/cache";
import { buildCacheKey } from "../../../../helpers/redis/cache-key";
import { JenisProgramPayload } from "../../../../../types/jenis_program";
import { iya_tidak } from "../../../../../types/iya_tidak";
import { createRepository, deleteRepository, getAllRepository, getDetailRepository, updateRepository } from "./repository";

export const getAllService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as querystring;

   const take = Number(query.limit) || 25;
   const filter = {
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
   const body = request.body as Partial<JenisProgramPayload>;
   const username = request.user?.preferred_username;

   await createRepository(prisma, {
      kode: String(body.kode),
      nama: String(body.nama),
      ipc: body.ipc ?? iya_tidak.TIDAK,
      user_modified: username,
   });

   await forgetByRequest(request);

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
   });
};

export const updateService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_jenis_program: string };
   const body = request.body as Partial<JenisProgramPayload>;
   const username = request.user?.preferred_username;

   await updateRepository(prisma, params.id_jenis_program, {
      kode: String(body.kode),
      nama: String(body.nama),
      ipc: body.ipc ?? iya_tidak.TIDAK,
      user_modified: username,
   });

   await forgetByRequest(request, true);

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

export const deleteService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_jenis_program: string };

   await deleteRepository(prisma, params.id_jenis_program);

   await forgetByRequest(request, true);

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

export const getDetailService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_jenis_program: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDetailRepository(prisma, params.id_jenis_program),
   });

   return reply.send({
      success: true,
      data,
   });
};

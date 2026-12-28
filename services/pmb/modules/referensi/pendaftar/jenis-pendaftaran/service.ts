import { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../../../generated/prisma/client";
import { querystring } from "../../../../common/schema";
import { forgetByRequest, remember } from "../../../../helpers/redis/cache";
import { buildCacheKey } from "../../../../helpers/redis/cache-key";
import { JenisPendaftaranPayload } from "../../../../../types/jenis_pendaftaran";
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
   const body = request.body as JenisPendaftaranPayload;

   await createRepository(prisma, {
      nama: body.nama,
   });

   await forgetByRequest(request);

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
   });
};

export const updateService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_jenis_pendaftaran: number };
   const body = request.body as JenisPendaftaranPayload;

   await updateRepository(prisma, Number(params.id_jenis_pendaftaran), {
      nama: body.nama,
   });

   await forgetByRequest(request, true);

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

export const deleteService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_jenis_pendaftaran: number };

   await deleteRepository(prisma, Number(params.id_jenis_pendaftaran));

   await forgetByRequest(request, true);

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

export const getDetailService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_jenis_pendaftaran: number };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDetailRepository(prisma, Number(params.id_jenis_pendaftaran)),
   });

   return reply.send({
      success: true,
      data,
   });
};

import { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../../../generated/prisma/client";
import { querystring } from "../../../../common/schema";
import { forgetByRequest, remember } from "../../../../helpers/redis/cache";
import { buildCacheKey } from "../../../../helpers/redis/cache-key";
import { createRepository, deleteRepository, getAllRepository, getDetailRepository, updateRepository } from "./repository";

type JasAlmamaterBody = { kode: string; nama: string };

const toPayload = (body: JasAlmamaterBody, username: string | undefined) => ({
   kode: body.kode.trim(),
   nama: body.nama.trim(),
   user_modified: username,
});

const notFound = (reply: FastifyReply) =>
   reply.status(404).send({
      success: false,
      message: "Data jas almamater tidak ditemukan.",
   });

export const getAllService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as querystring;

   const take = Number(query.limit) || 25;
   const filter = {
      take,
      skip: take * (Number(query.page) || 0),
      search: query.search?.trim() || undefined,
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
   const body = request.body as JasAlmamaterBody;

   await createRepository(prisma, toPayload(body, request.user?.preferred_username));

   await forgetByRequest(request);

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
   });
};

export const updateService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_jas_almamater: number };
   const body = request.body as JasAlmamaterBody;

   const updated = await updateRepository(prisma, Number(params.id_jas_almamater), toPayload(body, request.user?.preferred_username));

   if (updated === 0) return notFound(reply);

   await forgetByRequest(request, true);

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

export const deleteService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_jas_almamater: number };

   const deleted = await deleteRepository(prisma, Number(params.id_jas_almamater));

   if (deleted === 0) return notFound(reply);

   await forgetByRequest(request, true);

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

export const getDetailService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_jas_almamater: number };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDetailRepository(prisma, Number(params.id_jas_almamater)),
   });

   return reply.send({
      success: true,
      data,
   });
};

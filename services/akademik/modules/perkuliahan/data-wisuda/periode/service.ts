import { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../../../generated/prisma/client";
import { querystring } from "../../../../common/querystring";
import { forgetByPattern, remember } from "../../../../helpers/redis/cache";
import { buildCacheKey } from "../../../../helpers/redis/cache-key";
import {
   createRepository,
   deleteRepository,
   getAllRepository,
   getDetailRepository,
   getFormOptionsRepository,
   updateRepository,
} from "./repository";
import { PeriodeWisudaPayload } from "../../../../../types/periode_wisuda";
import { sanitizeString } from "../../../../common/helper";

export const getAllService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as querystring;

   const take = Number(query.limit) || 25;
   const filter = {
      take,
      skip: take * Number(query.page),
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

export const getFormOptionsService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getFormOptionsRepository(prisma),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const createService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const user_modified = request.user?.preferred_username;
   const body = request.body as PeriodeWisudaPayload;

   await createRepository(prisma, {
      nama: sanitizeString(body?.nama) ?? "",
      id_periode: body.id_periode,
      user_modified,
   });
   await forgetByPattern("GET:/perkuliahan/data-wisuda/periode*");

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
   });
};

export const updateService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_periode_wisuda: string };
   const user_modified = request.user?.preferred_username;
   const body = request.body as PeriodeWisudaPayload;

   await updateRepository(prisma, params.id_periode_wisuda, {
      nama: sanitizeString(body?.nama) ?? "",
      id_periode: body.id_periode,
      user_modified,
   });
   await forgetByPattern("GET:/perkuliahan/data-wisuda/periode*");

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

export const deleteService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_periode_wisuda: string };

   await deleteRepository(prisma, params.id_periode_wisuda);
   await forgetByPattern("GET:/perkuliahan/data-wisuda/periode*");

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

export const getDetailService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_periode_wisuda: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDetailRepository(prisma, params.id_periode_wisuda),
   });

   return reply.send({
      success: true,
      data,
   });
};

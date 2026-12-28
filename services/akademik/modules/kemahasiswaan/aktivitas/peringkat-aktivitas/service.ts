import { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../../../generated/prisma/client";
import { querystring } from "../../../../common/querystring";
import { forgetByPattern, remember } from "../../../../helpers/redis/cache";
import { buildCacheKey } from "../../../../helpers/redis/cache-key";
import { createRepository, deleteRepository, getAllRepository, getDetailRepository, updateRepository } from "./repository";
import { PeringkatAktivitasPayload } from "../../../../../types/peringkat_aktivitas";
import { sanitizeString } from "../../../../common/helper";

export const getAllService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as querystring;

   const take = Number(query.limit) || 25;
   const filter = {
      ...query,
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

export const createService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const user_modified = request.user?.preferred_username;
   const body = request.body as PeringkatAktivitasPayload;

   await createRepository(prisma, {
      nama: sanitizeString(body.nama) ?? "",
      user_modified,
   });
   await forgetByPattern("GET:/kemahasiswaan/aktivitas/peringkat-aktivitas*");

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
   });
};

export const updateService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const user_modified = request.user?.preferred_username;
   const body = request.body as PeringkatAktivitasPayload;
   const params = request.params as { id_peringkat_aktivitas: string };

   await updateRepository(prisma, params.id_peringkat_aktivitas, {
      nama: sanitizeString(body.nama) ?? "",
      user_modified,
   });
   await forgetByPattern("GET:/kemahasiswaan/aktivitas/peringkat-aktivitas*");

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

export const deleteService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_peringkat_aktivitas: string };

   await deleteRepository(prisma, params.id_peringkat_aktivitas);
   await forgetByPattern("GET:/kemahasiswaan/aktivitas/peringkat-aktivitas*");

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

export const getDetailService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_peringkat_aktivitas: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDetailRepository(prisma, params.id_peringkat_aktivitas),
   });

   return reply.send({
      success: true,
      data,
   });
};

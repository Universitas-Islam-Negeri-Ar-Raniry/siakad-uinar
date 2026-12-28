import { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../../../generated/prisma/client";
import { querystring } from "../../../../common/schema";
import { forgetByRequest, remember } from "../../../../helpers/redis/cache";
import { buildCacheKey } from "../../../../helpers/redis/cache-key";
import { KomposisiSeleksiPayload } from "../../../../../types/komposisi_seleksi";
import { createRepository, deleteRepository, getAllRepository, getDetailRepository, updateRepository } from "./repository";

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
   const body = request.body as KomposisiSeleksiPayload;
   const username = request.user?.preferred_username;

   await createRepository(prisma, {
      kode: body.kode,
      nama: body.nama,
      user_modified: username,
   });

   await forgetByRequest(request);

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
   });
};

export const updateService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_komposisi_seleksi: string };
   const body = request.body as KomposisiSeleksiPayload;
   const username = request.user?.preferred_username;

   await updateRepository(prisma, params.id_komposisi_seleksi, {
      kode: body.kode,
      nama: body.nama,
      user_modified: username,
   });

   await forgetByRequest(request, true);

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

export const deleteService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_komposisi_seleksi: string };

   await deleteRepository(prisma, params.id_komposisi_seleksi);

   await forgetByRequest(request, true);

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

export const getDetailService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_komposisi_seleksi: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDetailRepository(prisma, params.id_komposisi_seleksi),
   });

   return reply.send({
      success: true,
      data,
   });
};

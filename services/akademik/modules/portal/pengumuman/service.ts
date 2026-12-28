import { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../../generated/prisma/client";
import { querystring } from "../../../common/querystring";
import { sanitizeString } from "../../../common/helper";
import { forgetByPattern, remember } from "../../../helpers/redis/cache";
import { buildCacheKey } from "../../../helpers/redis/cache-key";
import {
   createRepository,
   deleteRepository,
   getAllRepository,
   getDetailRepository,
   getOptionsRepository,
   updateRepository,
} from "./repository";
import { PengumumanPayload } from "../../../../types/pengumuman";
import { encode } from "html-entities";
import { IyaTidak } from "../../../../types/iya_tidak";

export const getAllService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as querystring;

   const filter = {
      take: Number(query.limit),
      skip: Number(query.limit) * Number(query.page),
      search: sanitizeString(query.search) ?? "",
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

export const getOptionsService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getOptionsRepository(prisma),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const createService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const body = request.body as PengumumanPayload;
   const username = request.user?.preferred_username;

   await Promise.all([
      createRepository(prisma, {
         id_fakultas: body.id_fakultas,
         id_program_studi: body.id_program_studi || null,
         judul: sanitizeString(body.judul) ?? "",
         pengumuman: encode(sanitizeString(body.pengumuman) ?? ""),
         link_file: sanitizeString(body.link_file) ?? "",
         aktif: body.aktif as IyaTidak,
         prioritas: body.prioritas as IyaTidak,
         user_mofieid: username,
      }),
      forgetByPattern("GET:/portal/pengumuman*"),
      forgetByPattern("GET:/jadwal/pengumuman*"),
   ]);

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
   });
};

export const updateService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id: string };
   const body = request.body as PengumumanPayload;
   const username = request.user?.preferred_username;

   await Promise.all([
      updateRepository(prisma, params.id, {
         id_fakultas: body.id_fakultas,
         id_program_studi: body.id_program_studi || null,
         judul: sanitizeString(body.judul) ?? "",
         pengumuman: encode(sanitizeString(body.pengumuman) ?? ""),
         link_file: sanitizeString(body.link_file) ?? "",
         aktif: body.aktif as IyaTidak,
         prioritas: body.prioritas as IyaTidak,
         user_mofieid: username,
      }),
      forgetByPattern("GET:/portal/pengumuman*"),
      forgetByPattern("GET:/jadwal/pengumuman*"),
   ]);

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

export const deleteService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id: string };

   await Promise.all([
      deleteRepository(prisma, params.id),
      forgetByPattern("GET:/portal/pengumuman*"),
      forgetByPattern("GET:/jadwal/pengumuman*"),
   ]);

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

export const getDetailService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDetailRepository(prisma, params.id),
   });

   return reply.send({
      success: true,
      data,
   });
};

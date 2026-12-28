import { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../../generated/prisma/client";
import { SyaratUnggahAktivitasPayload } from "../../../../types/syarat_unggah_aktivitas";
import { sanitizeString } from "../../../common/helper";
import { querystring } from "../../../common/schema";
import { forgetByPattern, remember } from "../../../helpers/redis/cache";
import { buildCacheKey } from "../../../helpers/redis/cache-key";
import {
   createRepository,
   deleteRepository,
   getAllRepository,
   getDetailRepository,
   getFormOptionsRepository,
   updateRepository,
} from "./repository";

const CACHE_PATTERN = "GET:/data-pelengkap/syarat-unggah-aktivitas*";

type SyaratUnggahAktivitasParams = { id_syarat_unggah_aktivitas: string };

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
   const body = request.body as SyaratUnggahAktivitasPayload;

   await createRepository(prisma, {
      id_jenis_aktivitas_mahasiswa: Number(body.id_jenis_aktivitas_mahasiswa),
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
   const body = request.body as SyaratUnggahAktivitasPayload;
   const params = request.params as SyaratUnggahAktivitasParams;

   await updateRepository(prisma, params.id_syarat_unggah_aktivitas, {
      id_jenis_aktivitas_mahasiswa: Number(body.id_jenis_aktivitas_mahasiswa),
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
   const params = request.params as SyaratUnggahAktivitasParams;

   await deleteRepository(prisma, params.id_syarat_unggah_aktivitas);
   await forgetByPattern(CACHE_PATTERN);

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

export const getDetailService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as SyaratUnggahAktivitasParams;

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDetailRepository(prisma, params.id_syarat_unggah_aktivitas),
   });

   return reply.send({
      success: true,
      data,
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

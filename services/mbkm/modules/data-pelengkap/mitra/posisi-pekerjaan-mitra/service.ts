import { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../../../generated/prisma/client";
import { PosisiPekerjaanMitraPayload } from "../../../../../types/posisi_pekerjaan_mitra";
import { querystring } from "../../../../common/schema";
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

const CACHE_PATTERN = "GET:/data-pelengkap/mitra/posisi-pekerjaan-mitra*";

type ParamsPosisiPekerjaanMitra = { id_posisi_pekerjaan_mitra: string };

const buildPayload = (body: PosisiPekerjaanMitraPayload, user_modified: string | undefined): PosisiPekerjaanMitraPayload => ({
   id_posisi_pekerjaan: body.id_posisi_pekerjaan,
   aktif: body.aktif,
   id_instansi: Number(body.id_instansi),
   user_modified,
});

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
   const body = request.body as PosisiPekerjaanMitraPayload;

   await createRepository(prisma, buildPayload(body, user_modified));
   await forgetByPattern(CACHE_PATTERN);

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
   });
};

export const updateService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const user_modified = request.user?.preferred_username;
   const body = request.body as PosisiPekerjaanMitraPayload;
   const params = request.params as ParamsPosisiPekerjaanMitra;

   await updateRepository(prisma, params.id_posisi_pekerjaan_mitra, buildPayload(body, user_modified));
   await forgetByPattern(CACHE_PATTERN);

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

export const deleteService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as ParamsPosisiPekerjaanMitra;

   await deleteRepository(prisma, params.id_posisi_pekerjaan_mitra);
   await forgetByPattern(CACHE_PATTERN);

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

export const getDetailService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as ParamsPosisiPekerjaanMitra;

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDetailRepository(prisma, params.id_posisi_pekerjaan_mitra),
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

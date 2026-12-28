import { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../../../generated/prisma/client";
import { querystring } from "../../../../common/schema";
import { forgetByRequest, remember } from "../../../../helpers/redis/cache";
import { buildCacheKey } from "../../../../helpers/redis/cache-key";
import { PenilaianRaporPayload } from "../../../../../types/penilaian_rapor";
import {
   createRepository,
   deleteRepository,
   getAllRepository,
   getDetailRepository,
   getFormOptionsRepository,
   updateRepository,
} from "./repository";

const buildPayload = (body: PenilaianRaporPayload, username?: string): PenilaianRaporPayload => ({
   kode: body.kode,
   nama: body.nama,
   id_jenis_penilaian_rapor: body.id_jenis_penilaian_rapor,
   id_mata_pelajaran_seleksi: body.id_mata_pelajaran_seleksi || null,
   keterangan: body.keterangan || null,
   user_modified: username,
});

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
   const body = request.body as PenilaianRaporPayload;

   await createRepository(prisma, buildPayload(body, request.user?.preferred_username));

   await forgetByRequest(request);

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
   });
};

export const updateService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_penilaian_rapor: string };
   const body = request.body as PenilaianRaporPayload;

   await updateRepository(prisma, params.id_penilaian_rapor, buildPayload(body, request.user?.preferred_username));

   await forgetByRequest(request, true);

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

export const deleteService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_penilaian_rapor: string };

   await deleteRepository(prisma, params.id_penilaian_rapor);

   await forgetByRequest(request, true);

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

export const getDetailService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_penilaian_rapor: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDetailRepository(prisma, params.id_penilaian_rapor),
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

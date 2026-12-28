import { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../../../generated/prisma/client";
import { querystring } from "../../../../common/querystring";
import { forgetByPattern, remember } from "../../../../helpers/redis/cache";
import { buildCacheKey } from "../../../../helpers/redis/cache-key";
import { createRepository, deleteRepository, getAllRepository, getDetailRepository, updateRepository } from "./repository";
import { ReferensiTugasAkhirPayload } from "../../../../../types/referensi_tugas_akhir";
import { sanitizeString } from "../../../../common/helper";
import { IyaTidak } from "../../../../../types/iya_tidak";

export const getAllService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as querystring & { aktif?: string };

   const filter = {
      take: Number(query.limit) ?? 25,
      skip: Number(query.limit) * Number(query.page) || 0,
      search: sanitizeString(query.search) ?? "",
      aktif: (sanitizeString(query.aktif) ?? "") as IyaTidak,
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
   const body = request.body as ReferensiTugasAkhirPayload;
   const username = request.user?.preferred_username;

   await createRepository(prisma, {
      nama: sanitizeString(body.nama) ?? "",
      aktif: sanitizeString(body.aktif) as IyaTidak,
      user_modified: username,
   });

   await forgetByPattern(`GET:/perkuliahan/data-tugas-akhir/referensi*`);

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
   });
};

export const updateService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id: string };
   const body = request.body as ReferensiTugasAkhirPayload;
   const username = request.user?.preferred_username;

   await updateRepository(prisma, params.id, {
      nama: sanitizeString(body.nama) ?? "",
      aktif: sanitizeString(body.aktif) as IyaTidak,
      user_modified: username,
   });

   await forgetByPattern(`GET:/perkuliahan/data-tugas-akhir/referensi?*`);
   await forgetByPattern(`GET:/perkuliahan/data-tugas-akhir/referensi/${params.id}`);

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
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

export const deleteService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id: string };

   await deleteRepository(prisma, params.id);

   await forgetByPattern(`GET:/perkuliahan/data-tugas-akhir/referensi*`);

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

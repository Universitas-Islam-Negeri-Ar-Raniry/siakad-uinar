import { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../../generated/prisma/client";
import { AllPtPayload } from "../../../../types/all_pt";
import { sanitizeString } from "../../../common/helper";
import { querystring } from "../../../common/schema";
import { forgetByPattern, remember } from "../../../helpers/redis/cache";
import { buildCacheKey } from "../../../helpers/redis/cache-key";
import { getAllRepository, getDetailRepository, updateRepository } from "./repository";

const CACHE_PATTERN = "GET:/data-pelengkap/perguruan-tinggi-luar*";

type PerguruanTinggiLuarParams = { id_all_pt: string };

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

export const updateService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const body = request.body as AllPtPayload;
   const params = request.params as PerguruanTinggiLuarParams;

   await updateRepository(prisma, params.id_all_pt, {
      kode: sanitizeString(body.kode),
      nama: sanitizeString(body.nama) ?? "",
      nama_singkat: sanitizeString(body.nama_singkat),
   });
   await forgetByPattern(CACHE_PATTERN);

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

export const getDetailService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as PerguruanTinggiLuarParams;

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDetailRepository(prisma, params.id_all_pt),
   });

   return reply.send({
      success: true,
      data,
   });
};

import { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../../../generated/prisma/client";
import { querystring } from "../../../../common/schema";
import { forgetByRequest, remember } from "../../../../helpers/redis/cache";
import { buildCacheKey } from "../../../../helpers/redis/cache-key";
import {
   countJenjangPendRepository,
   getAllRepository,
   getDetailRepository,
   getFormOptionsRepository,
   isTingkatPendAdaRepository,
   replaceRepository,
} from "./repository";

type PemetaanJenjangParams = { id_tingkat_pend: string };
type PemetaanJenjangBody = { id_jenjang_pend: number[] };

const notFound = (reply: FastifyReply) =>
   reply.status(404).send({
      success: false,
      message: "Data tingkat studi tidak ditemukan.",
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

export const getDetailService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as PemetaanJenjangParams;

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDetailRepository(prisma, params.id_tingkat_pend),
   });

   if (!data) return notFound(reply);

   return reply.send({
      success: true,
      data,
   });
};

export const updateService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as PemetaanJenjangParams;
   const body = request.body as PemetaanJenjangBody;
   const idTingkatPend = params.id_tingkat_pend;
   const idJenjangPend = body.id_jenjang_pend.map(Number);

   if (!(await isTingkatPendAdaRepository(prisma, idTingkatPend))) return notFound(reply);

   const totalJenjang = await countJenjangPendRepository(prisma, idJenjangPend);
   if (totalJenjang !== idJenjangPend.length) {
      return reply.status(400).send({
         success: false,
         message: "Validasi gagal",
         errors: { id_jenjang_pend: "Terdapat jenjang pendidikan yang tidak ditemukan." },
      });
   }

   await replaceRepository(prisma, idTingkatPend, idJenjangPend);

   await forgetByRequest(request, true);

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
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

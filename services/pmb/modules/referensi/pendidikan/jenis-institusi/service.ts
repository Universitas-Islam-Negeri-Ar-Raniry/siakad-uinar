import { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../../../generated/prisma/client";
import { querystring } from "../../../../common/schema";
import { forgetByRequest, remember } from "../../../../helpers/redis/cache";
import { buildCacheKey } from "../../../../helpers/redis/cache-key";
import { JenisInstitusiPayload } from "../../../../../types/jenis_institusi";
import {
   createRepository,
   deleteRepository,
   getAllRepository,
   getDetailRepository,
   getFormOptionsRepository,
   updateRepository,
} from "./repository";

type JenisInstitusiBody = Pick<JenisInstitusiPayload, "nama" | "id_jenjang_pend">;

const toPayload = (body: JenisInstitusiBody, username: string | undefined) => ({
   nama: body.nama,
   id_jenjang_pend: Number(body.id_jenjang_pend),
   user_modified: username,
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

export const createService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const body = request.body as JenisInstitusiBody;

   await createRepository(prisma, toPayload(body, request.user?.preferred_username));

   await forgetByRequest(request);

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
   });
};

export const updateService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_jenis_institusi: string };
   const body = request.body as JenisInstitusiBody;

   await updateRepository(prisma, params.id_jenis_institusi, toPayload(body, request.user?.preferred_username));

   await forgetByRequest(request, true);

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

export const deleteService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_jenis_institusi: string };

   await deleteRepository(prisma, params.id_jenis_institusi);

   await forgetByRequest(request, true);

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

export const getDetailService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_jenis_institusi: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDetailRepository(prisma, params.id_jenis_institusi),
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

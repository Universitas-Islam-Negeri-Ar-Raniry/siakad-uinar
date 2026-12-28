import { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../../generated/prisma/client";
import { querystring } from "../../../common/schema";
import { forgetByPattern, forgetByRequest, remember } from "../../../helpers/redis/cache";
import { buildCacheKey, buildCachePattern } from "../../../helpers/redis/cache-key";
import type { IyaTidak } from "../../../../types/iya_tidak";
import { deleteSyaratPendaftaranRepository, jumlahBerkasSyaratPendaftaranRepository } from "../periode-pendaftaran/repository";
import { pesanTolakHapusSyarat } from "./aturan";
import { getAllRepository, getFormOptionsRepository, updateWajibRepository } from "./repository";

type SyaratSeleksiQuery = querystring & {
   id_periode_pendaftaran?: string;
   id_jenis_syarat_seleksi?: string;
   wajib?: IyaTidak | "";
};

type Params = { id_syarat_pendaftaran: string };

const notFound = (reply: FastifyReply) =>
   reply.status(404).send({
      success: false,
      message: "Data syarat pendaftaran tidak ditemukan.",
   });

/** Syarat pendaftaran juga tampil di bawah `/periode-pendaftaran` (list, detail, dan tab syarat), jadi cache GET di sana ikut dihapus. */
const forgetCache = async (request: FastifyRequest) => {
   await forgetByRequest(request, true);

   const pattern = buildCachePattern(request);

   await forgetByPattern(`${pattern.replace(/\/syarat-seleksi.*$/, "/periode-pendaftaran")}*`);
};

export const getAllService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as SyaratSeleksiQuery;

   const take = Number(query.limit) || 25;
   const filter = {
      take,
      skip: take * (Number(query.page) || 0),
      search: query.search?.trim() || undefined,
      id_periode_pendaftaran: query.id_periode_pendaftaran || undefined,
      id_jenis_syarat_seleksi: query.id_jenis_syarat_seleksi || undefined,
      wajib: query.wajib || undefined,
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

export const updateService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as Params;
   const body = request.body as { wajib: IyaTidak };

   const updated = await updateWajibRepository(prisma, params.id_syarat_pendaftaran, body.wajib, request.user?.preferred_username);

   if (updated === 0) return notFound(reply);

   await forgetCache(request);

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

export const deleteService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as Params;

   const tolak = pesanTolakHapusSyarat(await jumlahBerkasSyaratPendaftaranRepository(prisma, params.id_syarat_pendaftaran));
   if (tolak) return reply.status(409).send({ success: false, message: tolak });

   const deleted = await deleteSyaratPendaftaranRepository(prisma, params.id_syarat_pendaftaran);

   if (deleted === 0) return notFound(reply);

   await forgetCache(request);

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

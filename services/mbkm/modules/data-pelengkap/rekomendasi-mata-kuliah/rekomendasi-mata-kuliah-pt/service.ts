import { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../../../generated/prisma/client";
import { KurikulumMbkmPtPayload } from "../../../../../types/kurikulum_mbkm_pt";
import { sanitizeString } from "../../../../common/helper";
import { forgetByPattern, remember } from "../../../../helpers/redis/cache";
import { buildCacheKey } from "../../../../helpers/redis/cache-key";
import {
   type KurikulumMbkmPtFilter,
   cariPerguruanTinggiRepository,
   createRepository,
   deleteRepository,
   getAllRepository,
   getDetailRepository,
   getFormOptionsRepository,
   updateRepository,
} from "./repository";

const CACHE_PATTERN = "GET:/data-pelengkap/rekomendasi-mata-kuliah/rekomendasi-mata-kuliah-pt*";

type ParamsKurikulumMbkmPt = { id_kurikulum_mbkm_pt: string };

type QueryFormOptionsKurikulumMbkmPt = { id_program_studi_asal?: string | null; id_tahun_kurikulum_asal?: string };

type CreateKurikulumMbkmPtBody = Omit<KurikulumMbkmPtPayload, "id_matakuliah_kurikulum"> & { id_matakuliah_kurikulum: string[] };

const buildPayload = (body: KurikulumMbkmPtPayload, user_modified: string | undefined): KurikulumMbkmPtPayload => ({
   id_all_pt: body.id_all_pt,
   id_program_studi_asal: body.id_program_studi_asal,
   id_tahun_kurikulum_asal: body.id_tahun_kurikulum_asal,
   id_matakuliah_kurikulum: String(body.id_matakuliah_kurikulum),
   user_modified,
});

export const getAllService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as KurikulumMbkmPtFilter;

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
   const { id_matakuliah_kurikulum, ...body } = request.body as CreateKurikulumMbkmPtBody;

   await createRepository(
      prisma,
      id_matakuliah_kurikulum.map((id) => buildPayload({ ...body, id_matakuliah_kurikulum: id }, user_modified)),
   );
   await forgetByPattern(CACHE_PATTERN);

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
   });
};

export const updateService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const user_modified = request.user?.preferred_username;
   const body = request.body as KurikulumMbkmPtPayload;
   const params = request.params as ParamsKurikulumMbkmPt;

   await updateRepository(prisma, params.id_kurikulum_mbkm_pt, buildPayload(body, user_modified));
   await forgetByPattern(CACHE_PATTERN);

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

export const deleteService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as ParamsKurikulumMbkmPt;

   await deleteRepository(prisma, params.id_kurikulum_mbkm_pt);
   await forgetByPattern(CACHE_PATTERN);

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

export const getDetailService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as ParamsKurikulumMbkmPt;

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDetailRepository(prisma, params.id_kurikulum_mbkm_pt),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const getFormOptionsService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as QueryFormOptionsKurikulumMbkmPt;

   const id_program_studi_asal = query.id_program_studi_asal || undefined;
   const id_tahun_kurikulum_asal = query.id_tahun_kurikulum_asal || undefined;

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getFormOptionsRepository(prisma, id_program_studi_asal, id_tahun_kurikulum_asal),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const cariPerguruanTinggiService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as { search: string };
   const search = sanitizeString(query.search) ?? "";

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await cariPerguruanTinggiRepository(prisma, search),
   });

   return reply.send({
      success: true,
      data,
   });
};

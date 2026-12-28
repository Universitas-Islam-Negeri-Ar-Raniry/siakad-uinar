import { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../../../generated/prisma/client";
import { KurikulumMitraPayload } from "../../../../../types/kurikulum_mitra";
import { forgetByPattern, remember } from "../../../../helpers/redis/cache";
import { buildCacheKey } from "../../../../helpers/redis/cache-key";
import {
   type KurikulumMitraFilter,
   createRepository,
   deleteRepository,
   getAllRepository,
   getDetailRepository,
   getFormOptionsRepository,
   updateRepository,
} from "./repository";

const CACHE_PATTERN = "GET:/data-pelengkap/rekomendasi-mata-kuliah/rekomendasi-mata-kuliah-mitra*";

type ParamsKurikulumMitra = { id_kurikulum_mitra: string };

type CreateKurikulumMitraBody = Omit<KurikulumMitraPayload, "id_matakuliah_kurikulum"> & { id_matakuliah_kurikulum: string[] };

type QueryFormOptionsKurikulumMitra = { id_instansi?: number; id_program_studi?: string | null; id_tahun_kurikulum?: string };

const buildPayload = (body: KurikulumMitraPayload, user_modified: string | undefined): KurikulumMitraPayload => ({
   id_instansi: Number(body.id_instansi),
   id_program_studi: body.id_program_studi,
   id_posisi_pekerjaan_mitra: body.id_posisi_pekerjaan_mitra || undefined,
   id_tahun_kurikulum: body.id_tahun_kurikulum,
   id_matakuliah_kurikulum: String(body.id_matakuliah_kurikulum),
   user_modified,
});

export const getAllService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as KurikulumMitraFilter;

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
   const { id_matakuliah_kurikulum, ...body } = request.body as CreateKurikulumMitraBody;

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
   const body = request.body as KurikulumMitraPayload;
   const params = request.params as ParamsKurikulumMitra;

   await updateRepository(prisma, params.id_kurikulum_mitra, buildPayload(body, user_modified));
   await forgetByPattern(CACHE_PATTERN);

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

export const deleteService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as ParamsKurikulumMitra;

   await deleteRepository(prisma, params.id_kurikulum_mitra);
   await forgetByPattern(CACHE_PATTERN);

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

export const getDetailService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as ParamsKurikulumMitra;

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDetailRepository(prisma, params.id_kurikulum_mitra),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const getFormOptionsService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as QueryFormOptionsKurikulumMitra;

   const id_instansi = Number(query.id_instansi) || undefined;
   const id_program_studi = query.id_program_studi || undefined;
   const id_tahun_kurikulum = query.id_tahun_kurikulum || undefined;

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getFormOptionsRepository(prisma, id_instansi, id_program_studi, id_tahun_kurikulum),
   });

   return reply.send({
      success: true,
      data,
   });
};

import { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../../../generated/prisma/client";
import { querystring } from "../../../../common/querystring";
import { forgetByPattern, remember } from "../../../../helpers/redis/cache";
import { buildCacheKey } from "../../../../helpers/redis/cache-key";
import {
   cariMahasiswaRepository,
   createRepository,
   deleteRepository,
   getAllRepository,
   getDetailRepository,
   getFormOptionsRepository,
   updateRepository,
} from "./repository";
import { PesertaWisudaPayload } from "../../../../../types/peserta_wisuda";
import { IyaTidak } from "../../../../../types/iya_tidak";

export const getAllService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as querystring;

   const take = Number(query.limit) || 25;
   const filter = {
      ...query,
      take,
      skip: take * Number(query.page),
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

export const cariMahasiswaService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as { keyword: string };

   const data = await cariMahasiswaRepository(prisma, query.keyword);

   return reply.send({
      success: true,
      data,
   });
};

export const createService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const body = request.body as PesertaWisudaPayload;
   const user_modified = request.user?.preferred_username;

   await createRepository(prisma, {
      id_riwayat_pendidikan: body.id_riwayat_pendidikan,
      id_periode_wisuda: body.id_periode_wisuda,
      setuju_ikut_wisuda: body.setuju_ikut_wisuda as IyaTidak,
      validasi_mengikuti_wisuda: body.validasi_mengikuti_wisuda as IyaTidak,
      hadir_dalam_wisuda: body.hadir_dalam_wisuda as IyaTidak,
      jumlah_undangan: Number(body.jumlah_undangan),
      user_modified,
      ipk: Number(body.ipk),
      id_peserta_yudisium: body.id_peserta_yudisium,
   });
   await forgetByPattern("GET:/perkuliahan/data-wisuda/peserta*");

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
   });
};

export const updateService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_peserta_wisuda: string };
   const body = request.body as PesertaWisudaPayload;
   const user_modified = request.user?.preferred_username;

   await updateRepository(prisma, params.id_peserta_wisuda, {
      id_riwayat_pendidikan: body.id_riwayat_pendidikan,
      id_periode_wisuda: body.id_periode_wisuda,
      setuju_ikut_wisuda: body.setuju_ikut_wisuda as IyaTidak,
      validasi_mengikuti_wisuda: body.validasi_mengikuti_wisuda as IyaTidak,
      hadir_dalam_wisuda: body.hadir_dalam_wisuda as IyaTidak,
      jumlah_undangan: Number(body.jumlah_undangan),
      user_modified,
      ipk: Number(body.ipk),
      id_peserta_yudisium: body.id_peserta_yudisium,
   });
   await forgetByPattern("GET:/perkuliahan/data-wisuda/peserta*");

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

export const deleteService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_peserta_wisuda: string };

   await deleteRepository(prisma, params.id_peserta_wisuda);
   await forgetByPattern("GET:/perkuliahan/data-wisuda/peserta*");

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

export const getDetailService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_peserta_wisuda: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDetailRepository(prisma, params.id_peserta_wisuda),
   });

   return reply.send({
      success: true,
      data,
   });
};

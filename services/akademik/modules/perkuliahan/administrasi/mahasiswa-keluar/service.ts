import { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../../../generated/prisma/client";
import {
   getAllRepository,
   getCariMahasiswaRepository,
   getOptionsListRepository,
   getOptionsRepository,
   submitMahasiswaLulusDORepository,
} from "./repository";
import { remember } from "../../../../helpers/redis/cache";
import { buildCacheKey } from "../../../../helpers/redis/cache-key";
import { sanitizeString } from "../../../../common/helper";
import { LulusDoPayload } from "../../../../../types/lulus_do";

export const getAllService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as {
      limit: number;
      page: number;
      search?: string;
      id_periode?: number;
      id_program_studi?: string;
      angkatan?: number;
   };

   const take = Number(query.limit);
   const skip = Number(query.page) * take;

   const filter = {
      take,
      skip,
      search: sanitizeString(query.search) ?? "",
      id_periode: Number(query.id_periode),
      id_program_studi: sanitizeString(query.id_program_studi) ?? "",
      angkatan: Number(query.angkatan),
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

export const getOptionsService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getOptionsRepository(prisma),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const getOptionsListService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const data = await getOptionsListRepository(prisma);

   return reply.send({
      success: true,
      data,
   });
};

export const getCariMahasiswaService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as { search: string };

   const filter = {
      search: sanitizeString(query.search) ?? "",
   };

   const data = await getCariMahasiswaRepository(prisma, filter);

   return reply.send({
      success: true,
      data,
   });
};

export const createService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const body = request.body as LulusDoPayload;
   const username = request.user?.preferred_username;

   await submitMahasiswaLulusDORepository(prisma, {
      id_riwayat_pendidikan: body.id_riwayat_pendidikan,
      id_jenis_keluar: body.id_jenis_keluar,
      tanggal_keluar: body.tanggal_keluar,
      id_periode_keluar: body.id_periode_keluar,
      keterangan: body.keterangan,
      user_modified: username,
   });

   return reply.send({
      success: true,
      message: "Data berhasil disimpan.",
   });
};

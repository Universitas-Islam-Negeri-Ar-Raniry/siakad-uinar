import { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../../../generated/prisma/client";
import { querystring } from "../../../../common/schema";
import { forgetByRequest, remember } from "../../../../helpers/redis/cache";
import { buildCacheKey } from "../../../../helpers/redis/cache-key";
import { JenisSeleksiPayload } from "../../../../../types/jenis_seleksi";
import { createRepository, deleteRepository, getAllRepository, getDetailRepository, updateRepository } from "./repository";

const toPayload = (body: JenisSeleksiPayload, username: string | undefined): JenisSeleksiPayload => ({
   kode: body.kode,
   nama: body.nama,
   kelulusan: body.kelulusan,
   wajib_mengikuti: body.wajib_mengikuti,
   menggunakan_ruangan: body.menggunakan_ruangan,
   bebas_tes: body.bebas_tes,
   cbt: body.cbt,
   upload_berkas: body.upload_berkas,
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
   const body = request.body as JenisSeleksiPayload;

   await createRepository(prisma, toPayload(body, request.user?.preferred_username));

   await forgetByRequest(request);

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
   });
};

export const updateService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_jenis_seleksi: string };
   const body = request.body as JenisSeleksiPayload;

   await updateRepository(prisma, params.id_jenis_seleksi, toPayload(body, request.user?.preferred_username));

   await forgetByRequest(request, true);

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

export const deleteService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_jenis_seleksi: string };

   await deleteRepository(prisma, params.id_jenis_seleksi);

   await forgetByRequest(request, true);

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

export const getDetailService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_jenis_seleksi: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDetailRepository(prisma, params.id_jenis_seleksi),
   });

   return reply.send({
      success: true,
      data,
   });
};

import { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../../../generated/prisma/client";
import { querystring } from "../../../../common/querystring";
import { forgetByPattern, remember } from "../../../../helpers/redis/cache";
import { buildCacheKey } from "../../../../helpers/redis/cache-key";
import {
   createRepository,
   deleteRepository,
   getAllRepository,
   getDetailRepository,
   getFormOptionsRepository,
   updateRepository,
} from "./repository";
import { KelompokAktivitasMahasiswaPayload } from "../../../../../types/kelompok_aktivitas_mahasiswa";
import { IyaTidak } from "../../../../../types/iya_tidak";
import { sanitizeString } from "../../../../common/helper";

const mapPayload = (body: KelompokAktivitasMahasiswaPayload): KelompokAktivitasMahasiswaPayload => ({
   id_jenis_aktivitas_mahasiswa: body.id_jenis_aktivitas_mahasiswa,
   id_parent: body.id_parent ? body.id_parent : undefined,
   nama: sanitizeString(body.nama) ?? "",
   nama_en: sanitizeString(body.nama_en) ?? "",
   poin: Number(body.poin),
   aktif: body.aktif as IyaTidak,
   id_jenis_prestasi: body.id_jenis_prestasi,
});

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

export const createService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const user_modified = request.user?.preferred_username;
   const body = request.body as KelompokAktivitasMahasiswaPayload;

   await createRepository(prisma, {
      ...mapPayload(body),
      user_modified,
   });
   await forgetByPattern("GET:/kemahasiswaan/aktivitas/kelompok-aktivitas*");

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
   });
};

export const updateService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const user_modified = request.user?.preferred_username;
   const body = request.body as KelompokAktivitasMahasiswaPayload;
   const params = request.params as { id_kelompok_aktivitas_mahasiswa: string };

   await updateRepository(prisma, params.id_kelompok_aktivitas_mahasiswa, {
      ...mapPayload(body),
      user_modified,
   });
   await forgetByPattern("GET:/kemahasiswaan/aktivitas/kelompok-aktivitas*");

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

export const deleteService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_kelompok_aktivitas_mahasiswa: string };

   await deleteRepository(prisma, params.id_kelompok_aktivitas_mahasiswa);
   await forgetByPattern("GET:/kemahasiswaan/aktivitas/kelompok-aktivitas*");

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

export const getDetailService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_kelompok_aktivitas_mahasiswa: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDetailRepository(prisma, params.id_kelompok_aktivitas_mahasiswa),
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

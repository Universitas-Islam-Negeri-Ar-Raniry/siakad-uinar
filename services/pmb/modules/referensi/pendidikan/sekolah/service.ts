import { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../../../generated/prisma/client";
import { querystring } from "../../../../common/schema";
import { forgetByRequest, remember } from "../../../../helpers/redis/cache";
import { buildCacheKey } from "../../../../helpers/redis/cache-key";
import { AkreditasiSekolah } from "../../../../../types/akreditasi_sekolah";
import { SekolahPayload } from "../../../../../types/sekolah";
import {
   cariKecamatanRepository,
   createRepository,
   deleteRepository,
   getAllRepository,
   getDetailRepository,
   getFormOptionsRepository,
   updateRepository,
} from "./repository";

type SekolahBody = Omit<SekolahPayload, "create_at" | "update_at" | "user_modified" | "akreditasi"> & {
   akreditasi?: AkreditasiSekolah | "" | null;
};

/** String opsional kosong disimpan sebagai `null`. */
const nullable = (value: string | null | undefined) => {
   const trimmed = value?.trim();
   return trimmed ? trimmed : null;
};

const toPayload = (body: SekolahBody, username: string | undefined) => ({
   npsn: body.npsn.trim(),
   id_kecamatan: body.id_kecamatan,
   id_jenis_sekolah: nullable(body.id_jenis_sekolah),
   nama: body.nama.trim(),
   alamat: nullable(body.alamat),
   rt: nullable(body.rt),
   rw: nullable(body.rw),
   kode_pos: body.kode_pos ?? null,
   telepon: nullable(body.telepon),
   email: nullable(body.email),
   website: nullable(body.website),
   akreditasi: body.akreditasi ? body.akreditasi : null,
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
   const body = request.body as SekolahBody;

   await createRepository(prisma, toPayload(body, request.user?.preferred_username));

   await forgetByRequest(request);

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
   });
};

export const updateService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_sekolah: string };
   const body = request.body as SekolahBody;

   await updateRepository(prisma, params.id_sekolah, toPayload(body, request.user?.preferred_username));

   await forgetByRequest(request, true);

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

export const deleteService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_sekolah: string };

   await deleteRepository(prisma, params.id_sekolah);

   await forgetByRequest(request, true);

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

export const getDetailService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_sekolah: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDetailRepository(prisma, params.id_sekolah),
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

export const cariKecamatanService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const { query } = request.query as { query: string };

   const data = await cariKecamatanRepository(prisma, query.trim());

   return reply.send({
      success: true,
      data,
   });
};

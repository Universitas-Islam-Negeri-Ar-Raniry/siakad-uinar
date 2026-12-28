import { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../../../generated/prisma/client";
import { querystring } from "../../../../common/schema";
import { forgetByRequest, remember } from "../../../../helpers/redis/cache";
import { buildCacheKey } from "../../../../helpers/redis/cache-key";
import { AllProdiPayload } from "../../../../../types/all_prodi";
import { getAllRepository, getDetailRepository, getFormOptionsRepository, getJenjangPendRepository, updateRepository } from "./repository";

type ProdiBody = Pick<AllProdiPayload, "kode_program_studi" | "nama_program_studi" | "status" | "id_jenjang_pendidikan">;

/** String opsional kosong disimpan sebagai `null`. */
const nullable = (value: string | null | undefined) => {
   const trimmed = value?.trim();
   return trimmed ? trimmed : null;
};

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

export const updateService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_prodi: string };
   const body = request.body as ProdiBody;

   // `nama_jenjang_pendidikan` adalah salinan `jenjang_pend.nama`, jadi diisi dari sumbernya.
   let nama_jenjang_pendidikan: string | null = null;

   if (body.id_jenjang_pendidikan) {
      const jenjangPend = await getJenjangPendRepository(prisma, body.id_jenjang_pendidikan);

      if (!jenjangPend) {
         return reply.status(400).send({
            success: false,
            message: "Validasi gagal",
            errors: { id_jenjang_pendidikan: "Jenjang pendidikan tidak ditemukan." },
         });
      }

      nama_jenjang_pendidikan = jenjangPend.nama;
   }

   await updateRepository(prisma, params.id_prodi, {
      kode_program_studi: nullable(body.kode_program_studi),
      nama_program_studi: nullable(body.nama_program_studi),
      status: nullable(body.status),
      id_jenjang_pendidikan: body.id_jenjang_pendidikan ?? null,
      nama_jenjang_pendidikan,
   });

   await forgetByRequest(request, true);

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

export const getDetailService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_prodi: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDetailRepository(prisma, params.id_prodi),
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

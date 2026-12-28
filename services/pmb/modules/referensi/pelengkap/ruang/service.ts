import { FastifyReply, FastifyRequest } from "fastify";
import { Prisma, PrismaClient } from "../../../../../../generated/prisma/client";
import { querystring } from "../../../../common/schema";
import { forgetByRequest, remember } from "../../../../helpers/redis/cache";
import { buildCacheKey } from "../../../../helpers/redis/cache-key";
import { RuangKuliahPayload } from "../../../../../types/ruang_kuliah";
import {
   createRepository,
   deleteRepository,
   getAllRepository,
   getDetailRepository,
   getFormOptionsRepository,
   updateRepository,
} from "./repository";

type RuangKuliahBody = Pick<RuangKuliahPayload, "kode" | "nama" | "id_fakultas" | "id_program_studi" | "kapasitas" | "keterangan">;

/** String opsional kosong disimpan sebagai `null`. */
const nullable = (value: string | null | undefined) => {
   const trimmed = value?.trim();
   return trimmed ? trimmed : null;
};

const toPayload = (body: RuangKuliahBody, username: string | undefined) => ({
   kode: body.kode.trim(),
   nama: nullable(body.nama),
   id_fakultas: body.id_fakultas || null,
   id_program_studi: body.id_program_studi || null,
   kapasitas: body.kapasitas,
   keterangan: nullable(body.keterangan),
   user_modified: username,
});

const notFound = (reply: FastifyReply) =>
   reply.status(404).send({
      success: false,
      message: "Data ruang kuliah tidak ditemukan.",
   });

type ConflictMessages = Partial<Record<"P2002" | "P2003", string>>;

/**
 * Mengubah pelanggaran unique (P2002) dan foreign key (P2003) menjadi respons 409
 * dengan pesan khusus modul ini. Error lain dilempar ulang ke error handler global.
 */
const handleConflict = (error: unknown, reply: FastifyReply, messages: ConflictMessages) => {
   if (error instanceof Prisma.PrismaClientKnownRequestError && (error.code === "P2002" || error.code === "P2003")) {
      const message = messages[error.code];

      if (message) {
         return reply.status(409).send({
            success: false,
            message,
         });
      }
   }

   throw error;
};

const submitConflictMessages: ConflictMessages = {
   P2002: "Kode ruang kuliah sudah digunakan.",
   P2003: "Fakultas atau program studi yang dipilih tidak ditemukan.",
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

export const createService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const body = request.body as RuangKuliahBody;

   try {
      await createRepository(prisma, toPayload(body, request.user?.preferred_username));
   } catch (error) {
      return handleConflict(error, reply, submitConflictMessages);
   }

   await forgetByRequest(request);

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
   });
};

export const updateService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_ruang: string };
   const body = request.body as RuangKuliahBody;

   let updated: number;

   try {
      updated = await updateRepository(prisma, params.id_ruang, toPayload(body, request.user?.preferred_username));
   } catch (error) {
      return handleConflict(error, reply, submitConflictMessages);
   }

   if (updated === 0) return notFound(reply);

   await forgetByRequest(request, true);

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

export const deleteService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_ruang: string };

   let deleted: number;

   try {
      deleted = await deleteRepository(prisma, params.id_ruang);
   } catch (error) {
      return handleConflict(error, reply, {
         P2003: "Ruang kuliah masih digunakan pada jadwal kuliah atau jadwal ujian sehingga tidak dapat dihapus.",
      });
   }

   if (deleted === 0) return notFound(reply);

   await forgetByRequest(request, true);

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

export const getDetailService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_ruang: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDetailRepository(prisma, params.id_ruang),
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

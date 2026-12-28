import { FastifyReply, FastifyRequest } from "fastify";
import { sanitizeString } from "../../../../common/helper";
import {
   checkDuplicateKodeRepository,
   checkUpdateDuplicateKodeRepository,
   createRepository,
   deleteRepository,
   getAllRepository,
   getDetailRepository,
   getOptionsRepository,
   updateRepository,
} from "./repository";
import { RuangKuliahPayload } from "../../../../../types/ruang_kuliah";
import { querystring } from "../../../../common/querystring";
import { PrismaClient } from "../../../../../../generated/prisma/client";
import { forgetByPattern, remember } from "../../../../helpers/redis/cache";
import { buildCacheKey } from "../../../../helpers/redis/cache-key";

const toRequiredNumber = (value: unknown) => Number(value);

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

export const getDetailService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDetailRepository(prisma, params.id),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const createService = async (prisma: any, request: FastifyRequest, reply: FastifyReply) => {
   const body = request.body as RuangKuliahPayload;
   const username = request.user?.preferred_username;

   let validationError: Record<string, any> | null = {
      success: false,
      message: "Validasi gagal",
      errors: {},
   };

   await prisma.$transaction(async (tx: any) => {
      const duplicate = await checkDuplicateKodeRepository(tx, sanitizeString(body.kode) ?? "");

      if (duplicate) {
         validationError.errors.kode = "Kode sudah terdaftar";
         return;
      }

      await createRepository(tx, {
         kode: sanitizeString(body.kode),
         nama: sanitizeString(body.nama),
         id_fakultas: sanitizeString(body.id_fakultas),
         id_program_studi: body.id_program_studi || null,
         kapasitas: toRequiredNumber(body.kapasitas),
         keterangan: sanitizeString(body.keterangan),
         create_at: new Date(),
         user_modified: username,
      });
   });

   if (Object.keys(validationError.errors).length > 0) {
      return reply.status(400).send(validationError);
   }

   await forgetByPattern("GET:/data-pelengkap/perguruan-tinggi/ruang-kuliah*");

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
   });
};

export const updateService = async (prisma: any, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id: string };
   const body = request.body as RuangKuliahPayload;
   const username = request.user?.preferred_username;

   let validationError: Record<string, any> | null = {
      success: false,
      message: "Validasi gagal",
      errors: {},
   };

   await prisma.$transaction(async (tx: any) => {
      const duplicate = await checkUpdateDuplicateKodeRepository(tx, params.id, sanitizeString(body.kode) ?? "");

      if (duplicate) {
         validationError.errors.kode = "Kode sudah terdaftar";
         return;
      }

      await updateRepository(tx, params.id, {
         kode: sanitizeString(body.kode),
         nama: sanitizeString(body.nama),
         id_fakultas: sanitizeString(body.id_fakultas),
         id_program_studi: body.id_program_studi || null,
         kapasitas: toRequiredNumber(body.kapasitas),
         keterangan: sanitizeString(body.keterangan),
         update_at: new Date(),
         user_modified: username,
      });
   });

   if (Object.keys(validationError.errors).length > 0) {
      return reply.status(400).send(validationError);
   }

   await forgetByPattern("GET:/data-pelengkap/perguruan-tinggi/ruang-kuliah*");

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

export const deleteService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id: string };

   await deleteRepository(prisma, params.id);
   await forgetByPattern("GET:/data-pelengkap/perguruan-tinggi/ruang-kuliah*");

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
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

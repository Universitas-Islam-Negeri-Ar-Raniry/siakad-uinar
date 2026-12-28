import { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../../../generated/prisma/client";
import { querystring } from "../../../../common/querystring";
import { forgetByPattern, remember } from "../../../../helpers/redis/cache";
import { buildCacheKey } from "../../../../helpers/redis/cache-key";
import {
   checkDuplicateRepository,
   createRepository,
   deleteRepository,
   getAllRepository,
   getDetailRepository,
   updateRepository,
} from "./repository";
import { KegiatanAkademikPayload } from "../../../../../types/kegiatan_akademik";
import { sanitizeString } from "../../../../common/helper";

export const getAllService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as querystring;

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => {
         const filter = {
            take: Number(query.limit),
            skip: Number(query.limit) * Number(query.page),
         };

         return await getAllRepository(prisma, filter);
      },
   });

   return reply.send({
      success: true,
      ...data,
   });
};

export const createService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const body = request.body as KegiatanAkademikPayload;
   const username = request.user?.preferred_username;

   const duplicate = await checkDuplicateRepository(prisma, sanitizeString(body.kode) ?? "");

   let validationError: Record<string, any> | null = {
      success: false,
      message: "Validasi gagal",
      errors: {},
   };

   if (duplicate > 0) {
      validationError.errors.kode = "Kode sudah terdaftar";
   }

   if (Object.keys(validationError.errors).length > 0) {
      return reply.status(400).send(validationError);
   }

   await createRepository(prisma, {
      kode: sanitizeString(body.kode) ?? "",
      nama: sanitizeString(body.nama) ?? "",
      user_modified: username,
   });

   await forgetByPattern("GET:/portal/kegiatan/akademik*");

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
   });
};

export const updateService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id: string };
   const body = request.body as KegiatanAkademikPayload;
   const username = request.user?.preferred_username;

   const duplicate = await checkDuplicateRepository(prisma, sanitizeString(body.kode) ?? "", params.id);

   let validationError: Record<string, any> | null = {
      success: false,
      message: "Validasi gagal",
      errors: {},
   };

   if (duplicate > 0) {
      validationError.errors.kode = "Kode sudah terdaftar";
   }

   if (Object.keys(validationError.errors).length > 0) {
      return reply.status(400).send(validationError);
   }

   await updateRepository(prisma, params.id, {
      kode: sanitizeString(body.kode) ?? "",
      nama: sanitizeString(body.nama) ?? "",
      user_modified: username,
   });

   await forgetByPattern("GET:/portal/kegiatan/akademik*");

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

export const deleteService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id: string };

   await deleteRepository(prisma, params.id);

   await forgetByPattern("GET:/portal/kegiatan/akademik*");

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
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

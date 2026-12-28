import { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../../../generated/prisma/client";
import { querystring } from "../../../../common/querystring";
import { forgetByRequest, remember } from "../../../../helpers/redis/cache";
import { buildCacheKey } from "../../../../helpers/redis/cache-key";
import {
   constraintUniqueRepository,
   createRepository,
   deleteRepository,
   getAllRepository,
   getDetailRepository,
   updateRepository,
} from "./repository";
import { UnsurNilaiTugasAkhirPayload } from "../../../../../types/unsur_nilai_tugas_akhir";
import { sanitizeString } from "../../../../common/helper";

export const getAllService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as querystring;

   const take = Number(query.limit);
   const filter = {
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
   const username = request.user?.preferred_username;
   const body = request.body as UnsurNilaiTugasAkhirPayload;

   let validationError: Record<string, any> | null = {
      success: false,
      message: "Validasi gagal",
      errors: {},
   };

   const duplicateData = await constraintUniqueRepository(prisma, sanitizeString(body.kode) ?? "");

   if (duplicateData) {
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

   await forgetByRequest(request);

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
   });
};

export const updateService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_unsur_nilai_tugas_akhir: string };
   const username = request.user?.preferred_username;
   const body = request.body as UnsurNilaiTugasAkhirPayload;

   let validationError: Record<string, any> | null = {
      success: false,
      message: "Validasi gagal",
      errors: {},
   };

   const duplicateData = await constraintUniqueRepository(prisma, sanitizeString(body.kode) ?? "", params.id_unsur_nilai_tugas_akhir);

   if (duplicateData) {
      validationError.errors.kode = "Kode sudah terdaftar";
   }

   if (Object.keys(validationError.errors).length > 0) {
      return reply.status(400).send(validationError);
   }

   await updateRepository(prisma, params.id_unsur_nilai_tugas_akhir, {
      kode: sanitizeString(body.kode) ?? "",
      nama: sanitizeString(body.nama) ?? "",
      user_modified: username,
   });

   await forgetByRequest(request, true);

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

export const deleteService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_unsur_nilai_tugas_akhir: string };

   await deleteRepository(prisma, params.id_unsur_nilai_tugas_akhir);

   await forgetByRequest(request, true);

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

export const getDetailService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_unsur_nilai_tugas_akhir: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDetailRepository(prisma, params.id_unsur_nilai_tugas_akhir),
   });

   return reply.send({
      success: true,
      data,
   });
};

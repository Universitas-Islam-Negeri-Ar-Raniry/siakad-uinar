import { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../../../generated/prisma/client";
import { querystring } from "../../../../common/querystring";
import { forgetByPattern, remember } from "../../../../helpers/redis/cache";
import { buildCacheKey } from "../../../../helpers/redis/cache-key";
import {
   createRepository,
   deleteRepository,
   duplicateKodeRepository,
   getAllRepository,
   getDetailRepository,
   updateRepository,
} from "./repository";
import { UnsurNilaiProposalPayload } from "../../../../../types/unsur_nilai_proposal";
import { sanitizeString } from "../../../../common/helper";

export const getAllService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as querystring;

   const filter = {
      take: Number(query.limit) ?? 25,
      skip: Number(query.limit) * Number(query.page) || 0,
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
   const body = request.body as UnsurNilaiProposalPayload;
   const username = request.user?.preferred_username;

   let validationError: Record<string, any> | null = {
      success: false,
      message: "Validasi gagal",
      errors: {},
   };

   await prisma.$transaction(async (tx) => {
      const duplicateKode = await duplicateKodeRepository(tx as PrismaClient, body.kode);

      if (duplicateKode > 0) {
         validationError.errors.kode = "Kode sudah digunakan";
         return;
      }

      await createRepository(tx as PrismaClient, {
         kode: sanitizeString(body.kode) ?? "",
         nama: sanitizeString(body.nama) ?? "",
         user_modified: username,
      });
   });

   if (Object.keys(validationError.errors).length > 0) {
      return reply.status(400).send(validationError);
   }

   await forgetByPattern("GET:/perkuliahan/proposal-tugas-akhir/unsur-nilai*");

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
   });
};

export const updateService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id: string };
   const body = request.body as UnsurNilaiProposalPayload;
   const username = request.user?.preferred_username;

   let validationError: Record<string, any> | null = {
      success: false,
      message: "Validasi gagal",
      errors: {},
   };

   await prisma.$transaction(async (tx) => {
      const duplicateKode = await duplicateKodeRepository(tx as PrismaClient, body.kode, params.id);

      if (duplicateKode > 0) {
         validationError.errors.kode = "Kode sudah digunakan";
         return;
      }

      await updateRepository(tx as PrismaClient, params.id, {
         kode: sanitizeString(body.kode) ?? "",
         nama: sanitizeString(body.nama) ?? "",
         user_modified: username,
      });
   });

   if (Object.keys(validationError.errors).length > 0) {
      return reply.status(400).send(validationError);
   }

   await forgetByPattern("GET:/perkuliahan/proposal-tugas-akhir/unsur-nilai*");
   await forgetByPattern(`GET:/perkuliahan/proposal-tugas-akhir/unsur-nilai/${params.id}`);

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
   });
};

export const deleteService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id: string };

   await deleteRepository(prisma, params.id);

   await forgetByPattern("GET:/perkuliahan/proposal-tugas-akhir/unsur-nilai*");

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

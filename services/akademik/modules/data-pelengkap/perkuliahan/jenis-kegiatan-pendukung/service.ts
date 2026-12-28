import { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../../../generated/prisma/client";
import { querystring } from "../../../../common/querystring";
import {
   createRepository,
   deleteRepository,
   getAllRepository,
   getDetailRepository,
   uniqueJenisKegiatanPendukung,
   uniqueJenisKegiatanPendukungUpdate,
   updateRepository,
} from "./repository";
import { JenisKegiatanPendukungPayload } from "../../../../../types/jenis_kegiatan_pendukung";
import { sanitizeString } from "../../../../common/helper";

export const getAllService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as querystring;

   const take = Number(query.limit);
   const skip = take * Number(query.page);

   const data = await getAllRepository(prisma, take, skip);

   return reply.send({
      success: true,
      ...data,
   });
};

export const getDetailService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id: string };

   const data = await getDetailRepository(prisma, params.id);

   return reply.send({
      success: true,
      data,
   });
};

export const createService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const body = request.body as JenisKegiatanPendukungPayload;
   const username = request.user?.preferred_username;

   let validationError: Record<string, any> | null = {
      success: false,
      message: "Validasi gagal",
      errors: {},
   };

   await prisma.$transaction(async (tx) => {
      const duplicate = await uniqueJenisKegiatanPendukung(tx as PrismaClient, sanitizeString(body.kode) ?? "");

      if (duplicate) {
         validationError.errors.kode = "Kode sudah terdaftar";
         return;
      }

      await createRepository(tx as PrismaClient, {
         kode: sanitizeString(body.kode) ?? "",
         nama: sanitizeString(body.nama) ?? "",
         create_at: new Date(),
         user_modified: username,
      });
   });

   if (Object.keys(validationError.errors).length > 0) {
      return reply.status(400).send(validationError);
   }

   return reply.send({
      success: true,
      message: "Data berhasil disimpan.",
   });
};

export const updateService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id: string };
   const body = request.body as JenisKegiatanPendukungPayload;
   const username = request.user?.preferred_username;

   let validationError: Record<string, any> | null = {
      success: false,
      message: "Validasi gagal",
      errors: {},
   };

   await prisma.$transaction(async (tx) => {
      const duplicate = await uniqueJenisKegiatanPendukungUpdate(tx as PrismaClient, sanitizeString(body.kode) ?? "", params.id);

      if (duplicate) {
         validationError.errors.kode = "Kode sudah terdaftar";
         return;
      }

      await updateRepository(tx as PrismaClient, params.id, {
         kode: sanitizeString(body.kode) ?? "",
         nama: sanitizeString(body.nama) ?? "",
         update_at: new Date(),
         user_modified: username,
      });
   });

   if (Object.keys(validationError.errors).length > 0) {
      return reply.status(400).send(validationError);
   }

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

export const deleteService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id: string };

   await deleteRepository(prisma, params.id);

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

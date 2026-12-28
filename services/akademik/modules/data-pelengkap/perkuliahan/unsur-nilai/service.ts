import { FastifyReply, FastifyRequest } from "fastify";
import { querystring } from "../../../../common/querystring";
import {
   createRepository,
   deleteRepository,
   getAllRepository,
   getDetailRepository,
   getOptionsRepository,
   unsurNilaiUnique,
   unsurNilaiUniqueUpdate,
   updateRepository,
} from "./repository";
import { sanitizeString } from "../../../../common/helper";
import { UnsurNilaiPayload } from "../../../../../types/unsur_nilai";
import { PrismaClient } from "../../../../../../generated/prisma/client";

export const getAllService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as querystring;

   const data = await getAllRepository(prisma, Number(query.limit), Number(query.page));

   return reply.send({
      success: true,
      ...data,
   });
};

export const getOptionsService = async (prisma: PrismaClient, reply: FastifyReply) => {
   const data = await getOptionsRepository(prisma);

   return reply.send({
      success: true,
      data,
   });
};

export const createService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const body = request.body as UnsurNilaiPayload;
   const username = request.user?.preferred_username;

   let validationError: Record<string, any> | null = {
      success: false,
      message: "Validasi gagal",
      errors: {},
   };

   await prisma.$transaction(async (tx) => {
      const duplicate = await unsurNilaiUnique(tx as PrismaClient, sanitizeString(body.kode) ?? "");

      if (duplicate) {
         validationError.errors.kode = "Kode sudah terdaftar";
         return;
      }

      await createRepository(tx as PrismaClient, {
         kode: sanitizeString(body.kode) ?? "",
         nama: sanitizeString(body.nama) ?? "",
         nama_singkat: sanitizeString(body.nama_singkat) ?? "",
         id_metode_evaluasi: body.id_metode_evaluasi,
         create_at: new Date(),
         user_modified: username,
      });
   });

   if (Object.keys(validationError.errors).length > 0) {
      return reply.status(400).send(validationError);
   }

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
   });
};

export const updateService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const id_unsur_nilai = (request.params as { id: string })?.id;
   const body = request.body as UnsurNilaiPayload;
   const username = request.user?.preferred_username;

   let validationError: Record<string, any> | null = {
      success: false,
      message: "Validasi gagal",
      errors: {},
   };

   await prisma.$transaction(async (tx: any) => {
      const duplicate = await unsurNilaiUniqueUpdate(tx, sanitizeString(body.kode) ?? "", id_unsur_nilai);

      if (duplicate) {
         validationError.errors.kode = "Kode sudah terdaftar";
         return;
      }

      await updateRepository(tx, id_unsur_nilai, {
         kode: sanitizeString(body.kode) ?? "",
         nama: sanitizeString(body.nama) ?? "",
         nama_singkat: sanitizeString(body.nama_singkat) ?? "",
         id_metode_evaluasi: body.id_metode_evaluasi,
         create_at: new Date(),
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
   const id_unsur_nilai = (request.params as { id: string })?.id;

   await deleteRepository(prisma, id_unsur_nilai);

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

export const getDetailService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const id_unsur_nilai = (request.params as { id: string })?.id;

   const data = await getDetailRepository(prisma, id_unsur_nilai);

   return reply.send({
      success: true,
      data,
   });
};

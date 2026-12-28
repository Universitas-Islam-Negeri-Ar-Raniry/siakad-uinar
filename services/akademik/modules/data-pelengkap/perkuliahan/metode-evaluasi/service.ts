import { FastifyReply, FastifyRequest } from "fastify";
import { querystring } from "../../../../common/querystring";
import {
   createRepository,
   deleteRepository,
   getAllRepository,
   getDetailRepository,
   getOptionsRepository,
   updateRepository,
} from "./repository";
import { sanitizeString } from "../../../../common/helper";
import { MetodeEvaluasiPayload } from "../../../../../types/metode_evaluasi";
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
   const body = request.body as MetodeEvaluasiPayload;
   const username = request.user?.preferred_username;

   await createRepository(prisma, {
      nama: sanitizeString(body.nama) ?? "",
      id_jenis_evaluasi: body.id_jenis_evaluasi,
      create_at: new Date(),
      user_modified: username,
   });

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
   });
};

export const updateService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const id = (request.params as { id: number })?.id;
   const body = request.body as MetodeEvaluasiPayload;
   const username = request.user?.preferred_username;

   await updateRepository(prisma, id, {
      nama: sanitizeString(body.nama) ?? "",
      id_jenis_evaluasi: body.id_jenis_evaluasi,
      update_at: new Date(),
      user_modified: username,
   });

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

export const getDetailService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const id_metode_evaluasi = (request.params as { id: number })?.id;

   const data = await getDetailRepository(prisma, id_metode_evaluasi);

   return reply.send({
      success: true,
      data,
   });
};

export const deleteService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const id_metode_evaluasi = (request.params as { id: number })?.id;

   const data = await deleteRepository(prisma, id_metode_evaluasi);

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

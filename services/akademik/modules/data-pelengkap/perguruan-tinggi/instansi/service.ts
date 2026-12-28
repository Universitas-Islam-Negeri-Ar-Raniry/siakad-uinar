import { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../../../generated/prisma/client";
import { querystring } from "../../../../common/querystring";
import { createRepository, deleteRepository, getAllRepository, getDetailRepository, updateRepository } from "./repository";
import { InstansiPayload } from "../../../../../types/instansi";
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

export const createService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const body = request.body as InstansiPayload;
   const username = request.user?.preferred_username;

   const data = await createRepository(prisma, {
      nama: sanitizeString(body.nama) ?? "",
      alamat: sanitizeString(body.alamat) ?? "",
      telepon: sanitizeString(body.telepon) ?? "",
      create_at: new Date(),
      user_modified: username,
   });

   return reply.send({
      success: true,
      message: "Data berhasil disimpan.",
   });
};

export const updateService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id: number };
   const body = request.body as InstansiPayload;
   const username = request.user?.preferred_username;

   const data = await updateRepository(prisma, params.id, {
      nama: sanitizeString(body.nama) ?? "",
      alamat: sanitizeString(body.alamat) ?? "",
      telepon: sanitizeString(body.telepon) ?? "",
      update_at: new Date(),
      user_modified: username,
   });

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

export const deleteService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id: number };

   await deleteRepository(prisma, params.id);

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

export const getDetailService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id: number };

   const data = await getDetailRepository(prisma, params.id);

   return reply.send({
      success: true,
      data,
   });
};

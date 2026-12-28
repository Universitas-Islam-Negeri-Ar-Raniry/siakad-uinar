import { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../../../generated/prisma/client";
import { querystring } from "../../../../common/querystring";
import { createRepository, deleteRepository, getAllRepository, getDetailRepository, updateRepository } from "./repository";
import { TahapProposalPayload } from "../../../../../types/tahap_proposal";
import { sanitizeString } from "../../../../common/helper";
import { DateHelper } from "../../../../common/date";

export const getAllService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as querystring;

   const filter = {
      take: Number(query.limit) ?? 25,
      skip: Number(query.limit) * Number(query.page) || 0,
   };

   const data = await getAllRepository(prisma, filter);

   return reply.send({
      success: true,
      ...data,
   });
};

export const createService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const body = request.body as TahapProposalPayload;
   const username = request.user?.preferred_username;

   await createRepository(prisma, {
      nama: sanitizeString(body.nama) ?? "",
      create_at: DateHelper.now(),
      user_modified: username,
   });

   return reply.send({
      success: true,
      message: "Data berhasil disimpan.",
   });
};

export const updateService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id: string };
   const body = request.body as TahapProposalPayload;
   const username = request.user?.preferred_username;

   await updateRepository(prisma, params.id, {
      nama: sanitizeString(body.nama) ?? "",
      update_at: DateHelper.now(),
      user_modified: username,
   });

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

export const getDetailService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id: string };

   const data = await getDetailRepository(prisma, params.id);

   return reply.send({
      success: true,
      data,
   });
};

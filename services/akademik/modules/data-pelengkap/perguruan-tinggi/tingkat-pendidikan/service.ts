import { FastifyReply, FastifyRequest } from "fastify";
import { createRepository, deleteRepository, getAllRepository, getDetailRepository, updateRepository } from "./repository";
import { sanitizeString } from "../../../../common/helper";
import { TingkatPendPayload } from "../../../../../types/tingkat_pend";
import { querystring } from "../../../../common/querystring";

export const getDetailService = async (prisma: any, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id: string };

   const data = await getDetailRepository(prisma, params.id);

   return reply.send({
      success: true,
      data,
   });
};

export const deleteService = async (prisma: any, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id: string };

   await deleteRepository(prisma, params.id);

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

export const createService = async (prisma: any, request: FastifyRequest, reply: FastifyReply) => {
   const body = request.body as TingkatPendPayload;

   await createRepository(prisma, {
      jenjang: sanitizeString(body.jenjang) ?? "",
      masa_studi: Number(body.masa_studi),
      max_cuti: Number(body.max_cuti),
      max_studi: Number(body.max_studi),
   });

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
   });
};

export const updateService = async (prisma: any, request: FastifyRequest, reply: FastifyReply) => {
   const body = request.body as TingkatPendPayload;
   const params = request.params as { id: string };

   await updateRepository(prisma, params.id, {
      jenjang: sanitizeString(body.jenjang) ?? "",
      masa_studi: Number(body.masa_studi),
      max_cuti: Number(body.max_cuti),
      max_studi: Number(body.max_studi),
   });

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

export const getAllService = async (prisma: any, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as querystring;

   const data = await getAllRepository(prisma, Number(query.limit), Number(query.page));

   return reply.send({
      success: true,
      ...data,
   });
};

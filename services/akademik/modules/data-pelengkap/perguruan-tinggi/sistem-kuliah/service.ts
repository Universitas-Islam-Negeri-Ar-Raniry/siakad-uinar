import { FastifyReply, FastifyRequest } from "fastify";
import { createRepository, deleteRepository, getAllRepository, getDetailRepository, updateRepository } from "./repository";
import { sanitizeString } from "../../../../common/helper";
import { querystring } from "../../../../common/querystring";
import { SistemKuliahPayload } from "../../../../../types/sistem_kuliah";

export const getAllService = async (prisma: any, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as querystring;

   const data = await getAllRepository(prisma, Number(query.limit), Number(query.page));

   return reply.send({
      success: true,
      ...data,
   });
};

export const getDetailService = async (prisma: any, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id: string };

   const data = await getDetailRepository(prisma, params.id);

   return reply.send({
      success: true,
      data,
   });
};

export const createService = async (prisma: any, request: FastifyRequest, reply: FastifyReply) => {
   const body = request.body as SistemKuliahPayload;
   const username = request.user?.preferred_username;

   await createRepository(prisma, {
      nama: sanitizeString(body.nama) ?? "",
      create_at: new Date(),
      user_modified: username,
   });

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
   });
};

export const updateService = async (prisma: any, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id: string };
   const body = request.body as SistemKuliahPayload;
   const username = request.user?.preferred_username;

   await updateRepository(prisma, params.id, {
      nama: sanitizeString(body.nama) ?? "",
      update_at: new Date(),
      user_modified: username,
   });

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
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

import { FastifyReply, FastifyRequest } from "fastify";
import {
   createRepository,
   deleteRespository,
   getAllRepository,
   getDetailRespository,
   getOptionsRepository,
   updateRepository,
} from "./repository";
import { sanitizeString } from "../../../../common/helper";
import { JalurPendaftaranPayload } from "../../../../../types/jalur_pendaftaran";
import { PrismaClient } from "../../../../../../generated/prisma/client";
import { querystring } from "../../../../common/querystring";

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
   const body = request.body as JalurPendaftaranPayload;
   const username = request.user?.preferred_username;

   await createRepository(prisma, {
      nama: sanitizeString(body.nama) ?? "",
      id_jalur_masuk: Number(body.id_jalur_masuk),
      id_jenis_pendaftaran: Number(body.id_jenis_pendaftaran),
      create_at: new Date(),
      user_modified: username,
      keterangan: sanitizeString(body.keterangan) ?? "",
   });

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
   });
};

export const updateService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id: number };
   const body = request.body as JalurPendaftaranPayload;
   const username = request.user?.preferred_username;

   await updateRepository(prisma, Number(params.id), {
      nama: sanitizeString(body.nama) ?? "",
      id_jalur_masuk: Number(body.id_jalur_masuk),
      id_jenis_pendaftaran: Number(body.id_jenis_pendaftaran),
      update_at: new Date(),
      user_modified: username,
      keterangan: sanitizeString(body.keterangan) ?? "",
   });

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

export const getOptionsService = async (prisma: PrismaClient, reply: FastifyReply) => {
   const data = await getOptionsRepository(prisma);

   return reply.send({
      success: true,
      data,
   });
};

export const getDetailService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id: number };

   const data = await getDetailRespository(prisma, params.id);

   return reply.send({
      success: true,
      data,
   });
};

export const deleteService = async (prisma: any, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id: number };

   const data = await deleteRespository(prisma, params.id);

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

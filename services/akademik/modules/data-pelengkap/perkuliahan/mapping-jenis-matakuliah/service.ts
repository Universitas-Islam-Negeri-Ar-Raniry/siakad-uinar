import { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../../../generated/prisma/client";
import { querystring } from "../../../../common/querystring";
import {
   createRepository,
   deleteRepository,
   getAllRepository,
   getDetailRepository,
   getOptionsRepository,
   updateRepository,
} from "./repository";
import { MappingJenisMatakuliahPayload } from "../../../../../types/mapping_jenis_matakuliah";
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

export const getOptionsService = async (prisma: PrismaClient, reply: FastifyReply) => {
   const data = await getOptionsRepository(prisma);

   return reply.send({
      success: true,
      data,
   });
};

export const createService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const body = request.body as MappingJenisMatakuliahPayload;
   const username = request.user?.preferred_username;

   await createRepository(prisma, {
      id_jenis_matakuliah: body.id_jenis_matakuliah,
      nama: sanitizeString(body.nama) ?? "",
      create_at: new Date(),
      user_modified: username,
      id_jenis_aktivitas_mahasiswa: body.id_jenis_aktivitas_mahasiswa,
   });

   return reply.send({
      success: true,
      message: "Data berhasil disimpan.",
   });
};

export const updateService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id: string };
   const body = request.body as MappingJenisMatakuliahPayload;
   const username = request.user?.preferred_username;

   await updateRepository(prisma, params.id, {
      id_jenis_matakuliah: body.id_jenis_matakuliah,
      nama: sanitizeString(body.nama) ?? "",
      update_at: new Date(),
      user_modified: username,
      id_jenis_aktivitas_mahasiswa: body.id_jenis_aktivitas_mahasiswa,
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

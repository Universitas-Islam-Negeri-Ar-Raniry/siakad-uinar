import { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../../../generated/prisma/client";
import { querystring } from "../../../../common/querystring";
import { getAllRepository, getDetailRepository, updateRepository } from "./repository";
import { StatusHadirPayload } from "../../../../../types/status_hadir";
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

export const updateService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id: string };
   const body = request.body as StatusHadirPayload;
   const username = request.user?.preferred_username;

   await updateRepository(prisma, params.id, {
      kode: sanitizeString(body.kode) ?? "",
      nama: sanitizeString(body.nama) ?? "",
      terhitung_hadir: body.terhitung_hadir,
      berlaku_untuk_dosen: body.berlaku_untuk_dosen,
      berlaku_untuk_mahasiswa: body.berlaku_untuk_mahasiswa,
      update_at: new Date(),
      user_modified: username,
   });

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

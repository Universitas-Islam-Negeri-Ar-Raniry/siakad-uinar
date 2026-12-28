import { FastifyReply, FastifyRequest } from "fastify";
import { sanitizeString } from "../../../../common/helper";
import { createRepository, deleteRepository, getAllRepository, getDetailRepository, updateRepository } from "./repository";
import { JenisPertemuanEnum } from "../../../../../types/jenis_pertemuan_enum";
import { IyaTidak } from "../../../../../types/iya_tidak";
import { querystring } from "../../../../common/querystring";
import { JenisPertemuanPayload } from "../../../../../types/jenis_pertemuan";
import { PrismaClient } from "../../../../../../generated/prisma/client";

export const getDetailService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id: string };

   const data = await getDetailRepository(prisma, params.id);

   return reply.send({
      success: true,
      data,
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

export const getAllService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as querystring;

   const data = await getAllRepository(prisma, Number(query.limit) || 25, Number(query.page) || 0);

   return reply.send({
      success: true,
      ...data,
   });
};

export const createService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const body = request.body as JenisPertemuanPayload;
   const username = request.user?.preferred_username;

   await createRepository(prisma, {
      nama: sanitizeString(body.nama) ?? "",
      nama_singkat: sanitizeString(body.nama_singkat) ?? "",
      jenis: (sanitizeString(body.jenis) ?? null) as JenisPertemuanEnum,
      masuk_persentase_presensi: body.masuk_persentase_presensi,
      termasuk_ujian: (sanitizeString(body.termasuk_ujian) ?? "") as IyaTidak,
      create_at: new Date(),
      user_modified: username,
   });

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
   });
};

export const updateService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id: string };
   const body = request.body as JenisPertemuanPayload;
   const username = request.user?.preferred_username;

   await updateRepository(prisma, params.id, {
      nama: sanitizeString(body.nama) ?? "",
      nama_singkat: sanitizeString(body.nama_singkat) ?? "",
      jenis: (sanitizeString(body.jenis) ?? null) as JenisPertemuanEnum,
      masuk_persentase_presensi: body.masuk_persentase_presensi,
      termasuk_ujian: (sanitizeString(body.termasuk_ujian) ?? "") as IyaTidak,
      update_at: new Date(),
      user_modified: username,
   });

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

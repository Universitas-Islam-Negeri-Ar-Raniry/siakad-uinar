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
import { KalenderAkademikPayload } from "../../../../../types/kalender_akademik";
import { sanitizeString } from "../../../../common/helper";
import { forgetByPattern } from "../../../../helpers/redis/cache";

const forgetKalenderCache = async () =>
   await Promise.all([forgetByPattern("GET:/portal/kegiatan/kalender*"), forgetByPattern("GET:/jadwal/kalender-akademik*")]);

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
   const body = request.body as KalenderAkademikPayload;
   const username = request.user?.preferred_username;

   await createRepository(prisma, {
      tanggal_mulai: new Date(body.tanggal_mulai),
      tanggal_selesai: new Date(body.tanggal_selesai),
      id_kegiatan_akademik: body.id_kegiatan_akademik,
      keterangan: sanitizeString(body.keterangan) ?? "",
      id_libur_akademik: body.id_libur_akademik || null,
      id_periode: body.id_periode,
      create_at: new Date(),
      user_modified: username,
   });

   await forgetKalenderCache();

   return reply.send({
      success: true,
      message: "Data berhasil disimpan.",
   });
};

export const updateService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id: string };
   const body = request.body as KalenderAkademikPayload;
   const username = request.user?.preferred_username;

   await updateRepository(prisma, params.id, {
      tanggal_mulai: new Date(body.tanggal_mulai),
      tanggal_selesai: new Date(body.tanggal_selesai),
      id_kegiatan_akademik: body.id_kegiatan_akademik,
      keterangan: sanitizeString(body.keterangan) ?? "",
      id_libur_akademik: body.id_libur_akademik || null,
      id_periode: body.id_periode,
      update_at: new Date(),
      user_modified: username,
   });

   await forgetKalenderCache();

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

export const deleteService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id: string };

   await deleteRepository(prisma, params.id);

   await forgetKalenderCache();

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

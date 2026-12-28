import { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../../../generated/prisma/client";
import { querystring } from "../../../../common/querystring";
import { forgetByPattern, remember } from "../../../../helpers/redis/cache";
import { buildCacheKey } from "../../../../helpers/redis/cache-key";
import {
   createRepository,
   deleteRepository,
   getAllRepository,
   getDetailRepository,
   getOptionsFormsRepository,
   updateRepository,
} from "./repository";
import { KalenderAkademikPayload } from "../../../../../types/kalender_akademik";
import { sanitizeString } from "../../../../common/helper";

export const getAllService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as querystring;

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => {
         const filter = {
            take: Number(query.limit),
            skip: Number(query.limit) * Number(query.page),
         };

         return await getAllRepository(prisma, filter);
      },
   });

   return reply.send({
      success: true,
      ...data,
   });
};

export const getDetailService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDetailRepository(prisma, params.id),
   });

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
      user_modified: username,
   });

   await Promise.all([forgetByPattern("GET:/portal/kegiatan/kalender*"), forgetByPattern("GET:/jadwal/kalender-akademik*")]);

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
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
      user_modified: username,
   });

   await Promise.all([forgetByPattern("GET:/portal/kegiatan/kalender*"), forgetByPattern("GET:/jadwal/kalender-akademik*")]);

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

export const deleteService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id: string };

   await deleteRepository(prisma, params.id);

   await Promise.all([forgetByPattern("GET:/portal/kegiatan/kalender*"), forgetByPattern("GET:/jadwal/kalender-akademik*")]);

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

export const getOptionsFormsService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getOptionsFormsRepository(prisma),
   });

   return reply.send({
      success: true,
      data,
   });
};

import { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../../../generated/prisma/client";
import { querystring } from "../../../../common/querystring";
import { forgetByRequest, remember } from "../../../../helpers/redis/cache";
import { buildCacheKey } from "../../../../helpers/redis/cache-key";
import {
   createRepository,
   deleteRepository,
   getAllRepository,
   getDaftarPilihanJawabanSumberRepository,
   getDetailRepository,
   getOptionsFormsRepository,
   getOptionsRepository,
   getPeriodeAktifRepository,
   salinDataRepository,
   updateRepository,
} from "./repository";
import { PilihanJawabanKuesionerPayload } from "../../../../../types/pilihan_jawaban_kuesioner";
import { sanitizeNumericString, sanitizeString } from "../../../../common/helper";
import { DateHelper } from "../../../../common/date";

export const getAllService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as querystring & {
      id_periode: number;
      id_tingkat_pend: string;
   };

   const periode = await getPeriodeAktifRepository(prisma);
   const periode_aktif = periode?.id_periode ?? null;

   const filter = {
      take: Number(query.limit),
      skip: Number(query.page) * Number(query.limit),
      search: sanitizeString(query.search) ?? "",
      id_periode: query.id_periode ? Number(sanitizeNumericString(query.id_periode)) : Number(periode_aktif),
      id_tingkat_pend: sanitizeString(query.id_tingkat_pend) || null,
   };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getAllRepository(prisma, filter),
   });

   return reply.send({
      success: true,
      ...data,
   });
};

export const getDetailService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_pilihan_jawaban_kuesioner: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDetailRepository(prisma, params.id_pilihan_jawaban_kuesioner),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const createService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const body = request.body as PilihanJawabanKuesionerPayload;
   const username = request.user?.preferred_username;

   await createRepository(prisma, {
      id_periode: body.id_periode,
      id_tingkat_pend: body.id_tingkat_pend,
      jawaban: sanitizeString(body.jawaban) ?? "",
      nilai: body.nilai,
      user_modified: username,
   } as PilihanJawabanKuesionerPayload);

   await forgetByRequest(request);

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
   });
};

export const updateService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_pilihan_jawaban_kuesioner: string };
   const body = request.body as PilihanJawabanKuesionerPayload;
   const username = request.user?.preferred_username;

   await updateRepository(prisma, params.id_pilihan_jawaban_kuesioner, {
      id_periode: body.id_periode,
      id_tingkat_pend: body.id_tingkat_pend,
      jawaban: sanitizeString(body.jawaban) ?? "",
      nilai: body.nilai,
      user_modified: username,
   } as PilihanJawabanKuesionerPayload);

   await forgetByRequest(request, true);

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

export const deleteService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_pilihan_jawaban_kuesioner: string };

   await deleteRepository(prisma, params.id_pilihan_jawaban_kuesioner);

   await forgetByRequest(request, true);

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

export const getOptionsService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getOptionsRepository(prisma),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const salinDataService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const body = request.body as {
      id_periode_sumber: number;
      id_tingkat_pend_sumber: string;
      id_periode_target: number;
      id_tingkat_pend_target: string;
   };
   const username = request.user?.preferred_username;

   const daftarPilihan = await getDaftarPilihanJawabanSumberRepository(prisma, {
      id_periode: Number(body.id_periode_sumber),
      id_tingkat_pend: body.id_tingkat_pend_sumber,
   } as PilihanJawabanKuesionerPayload);

   const payload: PilihanJawabanKuesionerPayload[] =
      daftarPilihan?.map((item) => ({
         id_periode: Number(body.id_periode_target),
         id_tingkat_pend: body.id_tingkat_pend_target,
         jawaban: item.jawaban,
         nilai: Number(item.nilai),
         create_at: DateHelper.now(),
         user_modified: username,
      })) ?? [];

   if (payload.length > 0) {
      await salinDataRepository(prisma, payload);

      return reply.send({
         success: true,
         message: "Data berhasil disalin.",
      });
   }

   return reply.status(400).send({
      success: false,
      message: "Tidak ada daftar pilihan jawaban yang dapat disalin.",
   });
};

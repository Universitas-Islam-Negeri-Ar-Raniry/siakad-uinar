import { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../../../generated/prisma/client";
import { querystring } from "../../../../common/querystring";
import { sanitizeString } from "../../../../common/helper";
import { forgetByPattern, forgetByRequest, remember } from "../../../../helpers/redis/cache";
import { buildCacheKey } from "../../../../helpers/redis/cache-key";
import { PertanyaanKuesionerPayload } from "../../../../../types/pertanyaan_kuesioner";
import {
   createRepository,
   deleteRepository,
   getAllRepository,
   getDetailRepository,
   getFormsOptionsRepository,
   getOptionsRepository,
   getPeriodeAktifRepository,
   getSumberDataPenyalinanRepository,
   submitSalinDataRepository,
   updateRepository,
} from "./repository";
import { DateHelper } from "../../../../common/date";

export const getAllService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as querystring & {
      id_periode: number;
      id_kategori_edom: number;
      id_tingkat_pend: string;
   };

   const periode = await getPeriodeAktifRepository(prisma);

   const filter = {
      take: Number(query.limit),
      skip: Number(query.page) * Number(query.limit),
      search: sanitizeString(query.search) ?? "",
      id_periode: Number(query.id_periode ? query.id_periode : periode?.id_periode),
      id_kategori_edom: Number(query.id_kategori_edom),
      id_tingkat_pend: sanitizeString(query.id_tingkat_pend) || undefined,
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

export const getFormsOptionsService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getFormsOptionsRepository(prisma),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const getDetailService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_pertanyaan_kuesioner: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDetailRepository(prisma, params.id_pertanyaan_kuesioner),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const createService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const body = request.body as PertanyaanKuesionerPayload;
   const username = request.user?.preferred_username;

   await createRepository(prisma, {
      pertanyaan: sanitizeString(body.pertanyaan) ?? "",
      id_kategori_edom: body.id_kategori_edom,
      user_modified: username,
      id_periode: body.id_periode,
      id_tingkat_pend: body.id_tingkat_pend,
   } as PertanyaanKuesionerPayload);

   await forgetByRequest(request);

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
   });
};

export const updateService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_pertanyaan_kuesioner: string };
   const body = request.body as PertanyaanKuesionerPayload;
   const username = request.user?.preferred_username;

   await updateRepository(prisma, params.id_pertanyaan_kuesioner, {
      pertanyaan: sanitizeString(body.pertanyaan) ?? "",
      id_kategori_edom: body.id_kategori_edom,
      user_modified: username,
      id_periode: body.id_periode,
      id_tingkat_pend: body.id_tingkat_pend,
   } as PertanyaanKuesionerPayload);

   await forgetByRequest(request, true);

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

export const deleteService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_pertanyaan_kuesioner: string };

   await deleteRepository(prisma, params.id_pertanyaan_kuesioner);

   await forgetByPattern(`GET:/perkuliahan/kuesioner/pertanyaan*`);

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

export const salinDataService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const body = request.body as {
      id_periode_sumber: number;
      id_kategori_edom_sumber: number;
      id_tingkat_pend_sumber: string;
      id_periode_target: number;
      id_kategori_edom_target: number;
      id_tingkat_pend_target: string;
   };
   const username = request.user?.preferred_username;

   const daftarPertanyaan = await getSumberDataPenyalinanRepository(prisma, {
      id_kategori_edom: body.id_kategori_edom_sumber,
      id_periode: body.id_periode_sumber,
      id_tingkat_pend: body.id_tingkat_pend_sumber,
   });

   if (daftarPertanyaan.length > 0) {
      const payload: PertanyaanKuesionerPayload[] = daftarPertanyaan.map((item) => ({
         pertanyaan: sanitizeString(item.pertanyaan) ?? "",
         id_kategori_edom: body.id_kategori_edom_target,
         user_modified: username,
         id_periode: body.id_periode_target,
         id_tingkat_pend: body.id_tingkat_pend_target,
         create_at: DateHelper.now(),
      }));

      await submitSalinDataRepository(prisma, payload);

      await forgetByRequest(request, true);

      return reply.send({
         success: true,
         message: "Data berhasil disalin.",
      });
   }

   return reply.status(400).send({
      success: false,
      message: "Tidak ada daftar pertanyaan yang dapat disalin.",
   });
};

import { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../../../generated/prisma/client";
import { querystring } from "../../../../common/querystring";
import { forgetByPattern, remember } from "../../../../helpers/redis/cache";
import { buildCacheKey } from "../../../../helpers/redis/cache-key";
import {
   createAturanSemesterPendekRepository,
   deleteAturanSemesterPendekRepository,
   getAllRepository,
   getDetailRepository,
   getFormOptionsRepository,
   updateAturanSemesterPendekRepository,
   upsertPeriodeRepository,
} from "./repository";
import { PeriodePayload } from "../../../../../types/periode";
import { sanitizeString } from "../../../../common/helper";
import { Isaktifstatusenum } from "../../../../../types/isaktifstatusenum";
import { AturanSemesterPendekPayload } from "../../../../../types/aturan_semester_pendek";

export const getAllService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as querystring;

   const take = Number(query.limit) || 25;
   const filter = {
      ...query,
      take,
      skip: take * Number(query.page),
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

export const getFormOptionsService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getFormOptionsRepository(prisma),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const createService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const user_modified = request.user?.preferred_username;
   const body = request.body as AturanSemesterPendekPayload & {
      periode: PeriodePayload;
   };

   await prisma.$transaction(async (tx) => {
      const periode = await upsertPeriodeRepository(tx as PrismaClient, {
         id_periode: body.id_periode,
         nama: sanitizeString(body.periode.nama) ?? "",
         status: "TIDAK_AKTIF" as Isaktifstatusenum,
         user_modified,
         tanggal_awal_kuliah: body.periode.tanggal_awal_kuliah ? new Date(body.periode.tanggal_awal_kuliah) : undefined,
         tanggal_akhir_kuliah: body.periode.tanggal_akhir_kuliah ? new Date(body.periode.tanggal_akhir_kuliah) : undefined,
      });

      await createAturanSemesterPendekRepository(tx as PrismaClient, {
         id_periode: Number(periode?.id_periode),
         tanggal_awal_penawaran: new Date(body.tanggal_awal_penawaran),
         tanggal_akhir_penawaran: new Date(body.tanggal_akhir_penawaran),
         minimal_jumlah_pendaftar: body.minimal_jumlah_pendaftar,
         status: body.status as Isaktifstatusenum,
         user_modified,
      });
   });

   await forgetByPattern("GET:/perkuliahan/semester-pendek/periode*");

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
   });
};

export const updateService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_periode: number };
   const user_modified = request.user?.preferred_username;
   const body = request.body as AturanSemesterPendekPayload & {
      periode: PeriodePayload;
   };

   await prisma.$transaction(async (tx) => {
      const periode = await upsertPeriodeRepository(tx as PrismaClient, {
         id_periode: body.id_periode,
         nama: sanitizeString(body.periode.nama) ?? "",
         status: "TIDAK_AKTIF" as Isaktifstatusenum,
         user_modified,
         tanggal_awal_kuliah: body.periode.tanggal_awal_kuliah ? new Date(body.periode.tanggal_awal_kuliah) : undefined,
         tanggal_akhir_kuliah: body.periode.tanggal_akhir_kuliah ? new Date(body.periode.tanggal_akhir_kuliah) : undefined,
      });

      await updateAturanSemesterPendekRepository(tx as PrismaClient, params.id_periode, {
         id_periode: Number(periode?.id_periode),
         tanggal_awal_penawaran: new Date(body.tanggal_awal_penawaran),
         tanggal_akhir_penawaran: new Date(body.tanggal_akhir_penawaran),
         minimal_jumlah_pendaftar: body.minimal_jumlah_pendaftar,
         status: body.status as Isaktifstatusenum,
         user_modified,
      });
   });

   await forgetByPattern("GET:/perkuliahan/semester-pendek/periode*");

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

export const deleteService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_periode: number };

   await deleteAturanSemesterPendekRepository(prisma, params.id_periode);
   await forgetByPattern("GET:/perkuliahan/semester-pendek/periode*");

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

export const getDetailService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_periode: number };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDetailRepository(prisma, params.id_periode),
   });

   return reply.send({
      success: true,
      data,
   });
};

import { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../../../generated/prisma/client";
import { querystring } from "../../../../common/querystring";
import { forgetByRequest, remember } from "../../../../helpers/redis/cache";
import { buildCacheKey } from "../../../../helpers/redis/cache-key";
import {
   createPeriodeYudisiumRepository,
   deleteRepository,
   deleteSebaranProdiRepository,
   getAllRepository,
   getDetailRepository,
   getOptionsFormsRepository,
   getOptionsRepository,
   getSebaranProdiRepository,
   updatePeriodeYudisiumRepository,
   upsertProgramStudiYudisiumRepository,
} from "./repository";
import { FilterParams } from "./schema";
import { PeriodeYudisiumPayload } from "../../../../../types/periode_yudisium";
import { ProgramStudiYudisiumPayload } from "../../../../../types/program_studi_yudisium";
import { sanitizeString } from "../../../../common/helper";

export const getAllService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as querystring & FilterParams;

   const filter = {
      ...query,
      take: Number(query.limit),
      skip: Number(query.page) * Number(query.limit),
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

export const createService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const body = request.body as PeriodeYudisiumPayload & {
      program_studi_yudisium: Array<ProgramStudiYudisiumPayload & { checked: boolean }>;
   };
   const username = request.user?.preferred_username;

   await prisma.$transaction(async (tx) => {
      const periodeYudisium = await createPeriodeYudisiumRepository(
         tx as PrismaClient,
         {
            id_periode: body.id_periode,
            nama: sanitizeString(body.nama) ?? "",
            status: body.status,
            tanggal_awal_pendaftaran: new Date(body.tanggal_awal_pendaftaran),
            tanggal_akhir_pendaftaran: new Date(body.tanggal_akhir_pendaftaran),
            predikat_otomatis: body.predikat_otomatis,
            user_modified: username,
         } as PeriodeYudisiumPayload,
      );

      const payloadSebaranProdi: ProgramStudiYudisiumPayload[] = [];

      for (const item of body.program_studi_yudisium?.filter((e) => e.checked === true)) {
         payloadSebaranProdi.push({
            id_periode_yudisium: periodeYudisium.id,
            id_program_studi: item.id_program_studi,
            user_modified: username,
         });
      }

      if (payloadSebaranProdi.length > 0) {
         await upsertProgramStudiYudisiumRepository(tx as PrismaClient, payloadSebaranProdi);
      }
   });

   await forgetByRequest(request);

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
   });
};

export const updateService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_periode_yudisium: string };
   const body = request.body as PeriodeYudisiumPayload & {
      program_studi_yudisium: Array<ProgramStudiYudisiumPayload & { checked: boolean }>;
   };
   const username = request.user?.preferred_username;
   await prisma.$transaction(async (tx) => {
      await updatePeriodeYudisiumRepository(tx as PrismaClient, params.id_periode_yudisium, {
         id_periode: body.id_periode,
         nama: sanitizeString(body.nama) ?? "",
         status: body.status,
         tanggal_awal_pendaftaran: new Date(body.tanggal_awal_pendaftaran),
         tanggal_akhir_pendaftaran: new Date(body.tanggal_akhir_pendaftaran),
         predikat_otomatis: body.predikat_otomatis,
         user_modified: username,
      } as PeriodeYudisiumPayload);

      // Data program studi yang sudah tersimpan di database
      const existSebaranProdi = await getSebaranProdiRepository(tx as PrismaClient, params.id_periode_yudisium);

      // Hanya ambil program studi yang dicentang
      const selectedProdi = body.program_studi_yudisium?.filter((item) => item.checked === true) ?? [];

      // ID program studi yang masih dipilih
      const selectedProgramStudiIds = new Set(selectedProdi.map((item) => item.id_program_studi));

      // Cari ID program_studi_yudisium yang sudah ada di database
      // tetapi sudah tidak dipilih
      const idsToDelete = existSebaranProdi.filter((item) => !selectedProgramStudiIds.has(item.id_program_studi)).map((item) => item.id);

      // Hapus data yang sudah tidak dipilih
      if (idsToDelete.length > 0) {
         await deleteSebaranProdiRepository(tx as PrismaClient, idsToDelete);
      }

      // Siapkan data program studi yang dipilih
      const payloadSebaranProdi: ProgramStudiYudisiumPayload[] = selectedProdi.map((item) => ({
         id_periode_yudisium: params.id_periode_yudisium,
         id_program_studi: item.id_program_studi,
         user_modified: username,
      }));

      // Insert / update data yang dipilih
      if (payloadSebaranProdi.length > 0) {
         await upsertProgramStudiYudisiumRepository(tx as PrismaClient, payloadSebaranProdi);
      }
   });

   await forgetByRequest(request, true);

   return reply.send({ success: true, message: "Data berhasil diperbaharui." });
};

export const deleteService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_periode_yudisium: string };

   await deleteRepository(prisma, params.id_periode_yudisium);
   await forgetByRequest(request, true);

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

export const getDetailService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_periode_yudisium: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDetailRepository(prisma, params.id_periode_yudisium),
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

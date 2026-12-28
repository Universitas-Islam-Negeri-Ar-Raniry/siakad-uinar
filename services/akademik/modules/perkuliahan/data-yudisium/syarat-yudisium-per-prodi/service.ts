import { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../../../generated/prisma/client";
import { querystring } from "../../../../common/querystring";
import { forgetByRequest, remember } from "../../../../helpers/redis/cache";
import { buildCacheKey } from "../../../../helpers/redis/cache-key";
import {
   deleteRepository,
   getAllRepository,
   getDetailRepository,
   getOptionsFormsRepository,
   getOptionsRepository,
   upsertRepository,
   upsertSyaratYudisiumFakultasRepository,
   upsertSyaratYudisiumMasterRepository,
   upsertSyaratYudisiumProdiRepository,
} from "./repository";
import { SyaratYudisiumPerProdiPayload } from "../../../../../types/syarat_yudisium_per_prodi";
import { IyaTidak } from "../../../../../types/iya_tidak";
import { LevelSyaratYudisium } from "../../../../../types/level_syarat_yudisium";
import { SyaratYudisiumMasterPayload } from "../../../../../types/syarat_yudisium_master";
import { SyaratYudisiumFakultasPayload } from "../../../../../types/syarat_yudisium_fakultas";
import { SyaratYudisiumProdiPayload } from "../../../../../types/syarat_yudisium_prodi";
import { sanitizeString } from "../../../../common/helper";

export const getAllService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as querystring;

   const filter = {
      ...query,
      take: Number(query.limit),
      skip: Number(query.limit) * Number(query.page),
      search: sanitizeString(query.search) ?? "",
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

export const createService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const username = request.user?.preferred_username;
   const body = request.body as SyaratYudisiumMasterPayload & {
      syarat: SyaratYudisiumPerProdiPayload[];
      id_fakultas: string;
      id_program_studi: string;
   };

   await prisma.$transaction(async (tx) => {
      const syaratMaster = await upsertSyaratYudisiumMasterRepository(
         tx as PrismaClient,
         {
            id_periode: Number(body.id_periode),
            level: body.level as LevelSyaratYudisium,
            user_modified: username,
         } as SyaratYudisiumMasterPayload,
      );

      const payloadPerProdi: SyaratYudisiumPerProdiPayload[] = [];

      for (const item of body.syarat) {
         payloadPerProdi.push({
            id_syarat_yudisium: item.id_syarat_yudisium,
            upload_berkas: item.upload_berkas as IyaTidak,
            wajib: item.wajib as IyaTidak,
            user_modified: username,
            id_syarat_yudisium_master: syaratMaster.id,
         });
      }

      if (payloadPerProdi.length > 0) {
         await upsertRepository(tx as PrismaClient, payloadPerProdi);
      }

      if (body.level === "fakultas") {
         await upsertSyaratYudisiumFakultasRepository(
            tx as PrismaClient,
            {
               id_syarat_yudisium_master: syaratMaster.id,
               id_fakultas: body.id_fakultas,
               user_modified: username,
            } as SyaratYudisiumFakultasPayload,
         );
      }

      if (body.level === "program_studi") {
         await upsertSyaratYudisiumProdiRepository(
            tx as PrismaClient,
            {
               id_syarat_yudisium_master: syaratMaster.id,
               id_program_studi: body.id_program_studi,
               user_modified: username,
            } as SyaratYudisiumProdiPayload,
         );
      }
   });

   await forgetByRequest(request);

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
   });
};

export const updateService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_syarat_yudisium_master: string };
   const username = request.user?.preferred_username;
   const body = request.body as SyaratYudisiumMasterPayload & {
      syarat: SyaratYudisiumPerProdiPayload[];
      id_fakultas: string;
      id_program_studi: string;
   };

   await prisma.$transaction(async (tx) => {
      await upsertSyaratYudisiumMasterRepository(
         tx as PrismaClient,
         {
            id_periode: Number(body.id_periode),
            level: body.level as LevelSyaratYudisium,
            user_modified: username,
         } as SyaratYudisiumMasterPayload,
      );

      const payloadPerProdi: SyaratYudisiumPerProdiPayload[] = [];

      for (const item of body.syarat) {
         payloadPerProdi.push({
            id_syarat_yudisium: item.id_syarat_yudisium,
            upload_berkas: item.upload_berkas as IyaTidak,
            wajib: item.wajib as IyaTidak,
            user_modified: username,
            id_syarat_yudisium_master: params.id_syarat_yudisium_master,
         });
      }

      if (payloadPerProdi.length > 0) {
         await upsertRepository(tx as PrismaClient, payloadPerProdi);
      }

      if (body.level === "fakultas") {
         await upsertSyaratYudisiumFakultasRepository(
            tx as PrismaClient,
            {
               id_syarat_yudisium_master: params.id_syarat_yudisium_master,
               id_fakultas: body.id_fakultas,
               user_modified: username,
            } as SyaratYudisiumFakultasPayload,
         );
      }

      if (body.level === "program_studi") {
         await upsertSyaratYudisiumProdiRepository(
            tx as PrismaClient,
            {
               id_syarat_yudisium_master: params.id_syarat_yudisium_master,
               id_program_studi: body.id_program_studi,
               user_modified: username,
            } as SyaratYudisiumProdiPayload,
         );
      }
   });

   await forgetByRequest(request, true);

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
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

export const deleteService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_syarat_yudisium_master: string };

   await deleteRepository(prisma, params.id_syarat_yudisium_master);
   await forgetByRequest(request, true);

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

export const getDetailService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_syarat_yudisium_master: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDetailRepository(prisma, params.id_syarat_yudisium_master),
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

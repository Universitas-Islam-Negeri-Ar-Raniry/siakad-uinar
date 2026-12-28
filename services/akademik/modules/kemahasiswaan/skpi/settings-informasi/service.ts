import { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../../../generated/prisma/client";
import { forgetByPattern, remember } from "../../../../helpers/redis/cache";
import { InfoSkpiPayload } from "../../../../../types/info_skpi";
import { sanitizeString } from "../../../../common/helper";
import {
   getAllRepository,
   getDetailRepository,
   getFormOptionsRepository,
   upsertInfoSKPIRepository,
   upsertKemampuanKerjaRepository,
   upsertKKNIRepository,
   upsertPenguasaanRepository,
   upsertSikapRepository,
} from "./repository";
import { querystring } from "../../../../common/querystring";
import { buildCacheKey } from "../../../../helpers/redis/cache-key";
import { SkpiKkniPayload } from "../../../../../types/skpi_kkni";
import { SkpiKemampuanKerjaPayload } from "../../../../../types/skpi_kemampuan_kerja";
import { SkpiPenguasaanPayload } from "../../../../../types/skpi_penguasaan";
import { SkpiSikapPayload } from "../../../../../types/skpi_sikap";
import { encode } from "html-entities";

type InfoSkpiBody = Omit<InfoSkpiPayload, "id_program_studi">;
type SKPIKKNIBody = Omit<SkpiKkniPayload, "id_program_studi">;
type SKPIKemampuanKerjaBody = Omit<SkpiKemampuanKerjaPayload, "id_program_studi">;
type SKPIPenguasaanBody = Omit<SkpiPenguasaanPayload, "id_program_studi">;
type SKPISikapBody = Omit<SkpiSikapPayload, "id_program_studi">;

const mapPayloadInfoSKPI = (body: InfoSkpiBody): InfoSkpiBody => ({
   format_nomor: sanitizeString(body.format_nomor) ?? undefined,
   id_tingkat_pend_lanjutan: body.id_tingkat_pend_lanjutan,
   syarat_penerimaan: sanitizeString(body.syarat_penerimaan) ?? "",
   syarat_penerimaan_en: sanitizeString(body.syarat_penerimaan_en) ?? "",
   lama_studi: sanitizeString(body.lama_studi) ?? "",
   jenis_pendidikan: sanitizeString(body.jenis_pendidikan) ?? "",
   jenis_pendidikan_en: sanitizeString(body.jenis_pendidikan_en) ?? "",
   jenis_pendidikan_lanjut: sanitizeString(body.jenis_pendidikan_lanjut) ?? "",
   jenis_pendidikan_lanjut_en: sanitizeString(body.jenis_pendidikan_lanjut_en) ?? "",
   level_kkni: sanitizeString(body.level_kkni) ?? undefined,
   status_profesi: sanitizeString(body.status_profesi) ?? undefined,
   bahasa_pengantar: sanitizeString(body.bahasa_pengantar) ?? "",
   bahasa_pengantar_en: sanitizeString(body.bahasa_pengantar_en) ?? undefined,
});

const mapPayloadKemampuanKerja = (body: SKPIKemampuanKerjaBody): SKPIKemampuanKerjaBody => ({
   kemampuan: sanitizeString(encode(body.kemampuan)) ?? "",
   kemampuan_en: sanitizeString(encode(body.kemampuan_en)) ?? "",
});

const mapPayloadKKNI = (body: SKPIKKNIBody): SKPIKKNIBody => ({
   pendahuluan: sanitizeString(encode(body.pendahuluan)) ?? "",
   pendahuluan_en: sanitizeString(encode(body.pendahuluan_en)) ?? "",
   info_kkni: sanitizeString(encode(body.info_kkni)) ?? "",
   info_kkni_en: sanitizeString(encode(body.info_kkni_en)) ?? "",
});

const mapPayloadPenguasaan = (body: SKPIPenguasaanBody): SKPIPenguasaanBody => ({
   penguasaan: sanitizeString(encode(body.penguasaan)) ?? "",
   penguasaan_en: sanitizeString(encode(body.penguasaan_en)) ?? "",
});

const mapPayloadSikap = (body: SKPISikapBody): SKPISikapBody => ({
   sikap: sanitizeString(encode(body.sikap)) ?? "",
   sikap_en: sanitizeString(encode(body.sikap_en)) ?? "",
});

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

export const upsertService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const user_modified = request.user?.preferred_username;
   const body = request.body as {
      info_skpi: InfoSkpiBody;
      skpi_kemampuan_kerja: SKPIKemampuanKerjaBody;
      skpi_kkni: SKPIKKNIBody;
      skpi_penguasaan: SKPIPenguasaanBody;
      skpi_sikap: SKPISikapBody;
   };
   const params = request.params as { id_program_studi: string };

   await prisma.$transaction(async (tx) => {
      await upsertInfoSKPIRepository(tx as PrismaClient, params.id_program_studi, {
         ...mapPayloadInfoSKPI(body.info_skpi),
         user_modified,
      });

      await upsertKemampuanKerjaRepository(tx as PrismaClient, params.id_program_studi, {
         ...mapPayloadKemampuanKerja(body.skpi_kemampuan_kerja),
         user_modified,
      });

      await upsertKKNIRepository(tx as PrismaClient, params.id_program_studi, {
         ...mapPayloadKKNI(body.skpi_kkni),
         user_modified,
      });

      await upsertPenguasaanRepository(tx as PrismaClient, params.id_program_studi, {
         ...mapPayloadPenguasaan(body.skpi_penguasaan),
         user_modified,
      });

      await upsertSikapRepository(tx as PrismaClient, params.id_program_studi, {
         ...mapPayloadSikap(body.skpi_sikap),
         user_modified,
      });
   });

   await forgetByPattern("GET:/kemahasiswaan/skpi/settings-informasi*");

   return reply.send({
      success: true,
      message: "Data berhasil disimpan.",
   });
};

export const getDetailService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_program_studi: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDetailRepository(prisma, params.id_program_studi),
   });

   return reply.send({
      success: true,
      data,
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

import { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../../../generated/prisma/client";
import { querystring } from "../../../../common/querystring";
import {
   createAturanProposalRepository,
   createDetailTahapRepository,
   createSyaratProposalRepository,
   deleteAturanProposalRepository,
   deleteSyaratProposalRepository,
   deleteTahapAturanProposalRepository,
   getAllRepository,
   getDetailRepository,
   getDetailSyaratProposalRepository,
   getDetailTahapAturanProposalRepository,
   getOptionsDetailTahapRepository,
   getOptionsFormsRepository,
   getOptionsSyaratProposalRepository,
   getSyaratProposalRepository,
   getTahapAturanProposalRepository,
   updateAturanProposalRepository,
   updateDetailTahapRepository,
   updateSyaratProposalRepository,
} from "./repository";
import { forgetByPattern, remember } from "../../../../helpers/redis/cache";
import { buildCacheKey } from "../../../../helpers/redis/cache-key";
import { AturanProposalPayload } from "../../../../../types/aturan_proposal";
import { TahapAturanProposalPayload } from "../../../../../types/tahap_aturan_proposal";
import { IyaTidak } from "../../../../../types/iya_tidak";
import { SyaratProposalPayload } from "../../../../../types/syarat_proposal";
import { sanitizeString } from "../../../../common/helper";

export const getAllService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as querystring;

   const filter = {
      take: Number(query.limit) ?? 25,
      skip: Number(query.limit) * Number(query.page) || 0,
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
   const body = request.body as AturanProposalPayload;
   const username = request.user?.preferred_username;

   await createAturanProposalRepository(prisma, {
      id_periode: Number(body.id_periode),
      id_program_studi: body.id_program_studi,
      id_jenis_aktivitas_mahasiswa: Number(body.id_jenis_aktivitas_mahasiswa),
      minimal_sks_lulus: body.minimal_sks_lulus ?? null,
      user_modified: username,
   });

   await forgetByPattern("GET:/perkuliahan/proposal-tugas-akhir/aturan*");

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
   });
};

export const updateService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id: string };
   const body = request.body as AturanProposalPayload;
   const username = request.user?.preferred_username;

   await updateAturanProposalRepository(prisma, params.id, {
      id_periode: Number(body.id_periode),
      id_program_studi: body.id_program_studi,
      id_jenis_aktivitas_mahasiswa: Number(body.id_jenis_aktivitas_mahasiswa),
      minimal_sks_lulus: body.minimal_sks_lulus ?? null,
      user_modified: username,
   });

   await forgetByPattern("GET:/perkuliahan/proposal-tugas-akhir/aturan*");

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

export const deleteService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id: string };

   await deleteAturanProposalRepository(prisma, params.id);

   await forgetByPattern("GET:/perkuliahan/proposal-tugas-akhir/aturan*");

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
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

export const createDetailTahapService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const body = request.body as TahapAturanProposalPayload;
   const username = request.user?.preferred_username;

   await createDetailTahapRepository(prisma, {
      id_aturan_proposal: body.id_aturan_proposal,
      id_tahap_proposal: body.id_tahap_proposal,
      ujian: body.ujian as IyaTidak,
      user_modified: username,
   });

   await forgetByPattern("GET:/perkuliahan/proposal-tugas-akhir/aturan*");

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
   });
};

export const updateDetailTahapService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_tahap_aturan_proposal: string };
   const body = request.body as TahapAturanProposalPayload;
   const username = request.user?.preferred_username;

   await updateDetailTahapRepository(prisma, params.id_tahap_aturan_proposal, {
      id_aturan_proposal: body.id_aturan_proposal,
      id_tahap_proposal: body.id_tahap_proposal,
      ujian: body.ujian as IyaTidak,
      user_modified: username,
   });

   await forgetByPattern("GET:/perkuliahan/proposal-tugas-akhir/aturan*");

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
   });
};

export const getOptionsDetailTahapService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getOptionsDetailTahapRepository(prisma),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const getTahapAturanProposalService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as { id_aturan_proposal: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getTahapAturanProposalRepository(prisma, query.id_aturan_proposal),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const deleteTahapAturanProposalService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id: string };
   const query = request.query as { id_aturan_proposal: string };

   await deleteTahapAturanProposalRepository(prisma, params.id);

   await forgetByPattern("GET:/perkuliahan/proposal-tugas-akhir/aturan*");

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

export const getDetailTahapAturanProposalService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as { id_aturan_proposal: string };
   const params = request.params as { id_tahap_aturan_proposal: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDetailTahapAturanProposalRepository(prisma, query.id_aturan_proposal, params.id_tahap_aturan_proposal),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const getOptionsSyaratProposalService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as { id_aturan_proposal: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getOptionsSyaratProposalRepository(prisma, query.id_aturan_proposal),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const createSyaratProposalService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const body = request.body as SyaratProposalPayload;
   const username = request.user?.preferred_username;

   await createSyaratProposalRepository(prisma, {
      id_aturan_proposal: body.id_aturan_proposal,
      id_referensi_tugas_akhir: body.id_referensi_tugas_akhir,
      keterangan: sanitizeString(body.keterangan) ?? "",
      upload_berkas: body.upload_berkas as IyaTidak,
      jumlah_dokumen: Number(body.jumlah_dokumen),
      aktif: body.aktif as IyaTidak,
      user_modified: username,
      id_tahap_aturan_proposal: body.id_tahap_aturan_proposal,
   });

   await forgetByPattern("GET:/perkuliahan/proposal-tugas-akhir/aturan*");

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
   });
};

export const updateSyaratProposalService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id: string };
   const body = request.body as SyaratProposalPayload;
   const username = request.user?.preferred_username;

   await updateSyaratProposalRepository(prisma, params.id, {
      id_aturan_proposal: body.id_aturan_proposal,
      id_referensi_tugas_akhir: body.id_referensi_tugas_akhir,
      keterangan: sanitizeString(body.keterangan) ?? "",
      upload_berkas: body.upload_berkas as IyaTidak,
      jumlah_dokumen: Number(body.jumlah_dokumen),
      aktif: body.aktif as IyaTidak,
      user_modified: username,
      id_tahap_aturan_proposal: body.id_tahap_aturan_proposal,
   });

   await forgetByPattern("GET:/perkuliahan/proposal-tugas-akhir/aturan*");

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

export const deleteSyaratProposalService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id: string };
   const query = request.query as { id_aturan_proposal: string };

   await deleteSyaratProposalRepository(prisma, params.id);

   await forgetByPattern("GET:/perkuliahan/proposal-tugas-akhir/aturan*");

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

export const getSyaratProposalService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as { id_aturan_proposal: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getSyaratProposalRepository(prisma, query.id_aturan_proposal),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const getDetailSyaratProposalService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDetailSyaratProposalRepository(prisma, params.id),
   });

   return reply.send({
      success: true,
      data,
   });
};

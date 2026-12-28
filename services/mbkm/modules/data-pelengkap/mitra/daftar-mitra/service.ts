import type { FastifyReply, FastifyRequest } from "fastify";
import { Readable } from "node:stream";
import { PrismaClient } from "../../../../../../generated/prisma/client";
import { readMultipartField, sanitizeString } from "../../../../common/helper";
import { querystring } from "../../../../common/schema";
import { forgetByPattern, remember } from "../../../../helpers/redis/cache";
import { buildCacheKey } from "../../../../helpers/redis/cache-key";
import { deleteGoogleDriveFile, drive, uploadFileToGoogleDrive } from "../../../../lib/google-drive";
import { silahStorage } from "../../../../lib/google-folder";
import { readAndValidateUpload, UploadValidationError } from "../../../../lib/upload";
import {
   cariWilayahRepository,
   createRepository,
   deleteRepository,
   getAllRepository,
   getDetailRepository,
   getFileMouRepository,
   getFormOptionsRepository,
   getAllPosisiPekerjaanRepository,
   createPosisiPekerjaanRepository,
   updatePosisiPekerjaanRepository,
   deletePosisiPekerjaanRepository,
   getDetailPosisiPekerjaanRepository,
   getFormOptionsPosisiPekerjaanRepository,
   getAllPembimbingInstansiRepository,
   createPembimbingInstansiRepository,
   updatePembimbingInstansiRepository,
   deletePembimbingInstansiRepository,
   getDetailPembimbingInstansiRepository,
   getFormOptionsPembimbingInstansiRepository,
   updateRepository,
   uploadMouRepository,
   type DaftarMitraPayload,
   type PosisiPekerjaanMitraPayload,
   type PembimbingInstansiPayload,
} from "./repository";

const CACHE_PATTERN = "GET:/data-pelengkap/mitra/daftar-mitra*";

type ParamsDaftarMitra = { id_instansi: number };

type DaftarMitraBody = {
   nama: string;
   alamat?: string | null;
   telepon?: string | null;
   email?: string | null;
   website?: string | null;
   id_jenis_mitra?: string | null;
   id_jenis_industri?: string | null;
   id_ukuran_mitra?: string | null;
   id_wilayah?: string | null;
};

const buildPayload = (body: DaftarMitraBody, user_modified: string | undefined): DaftarMitraPayload => ({
   nama: sanitizeString(body.nama) ?? "",
   alamat: sanitizeString(body.alamat),
   telepon: sanitizeString(body.telepon),
   email: sanitizeString(body.email),
   website: sanitizeString(body.website),
   id_jenis_mitra: sanitizeString(body.id_jenis_mitra),
   id_jenis_industri: sanitizeString(body.id_jenis_industri),
   id_ukuran_mitra: sanitizeString(body.id_ukuran_mitra),
   id_wilayah: sanitizeString(body.id_wilayah),
   user_modified,
});

export const getAllService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as querystring;

   const take = Number(query.limit) || 25;
   const filter = {
      ...query,
      take,
      skip: take * (Number(query.page) || 0),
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
   const user_modified = request.user?.preferred_username;
   const body = request.body as DaftarMitraBody;

   const created = await createRepository(prisma, buildPayload(body, user_modified));
   await forgetByPattern(CACHE_PATTERN);

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
      data: created,
   });
};

export const updateService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const user_modified = request.user?.preferred_username;
   const body = request.body as DaftarMitraBody;
   const params = request.params as ParamsDaftarMitra;

   await updateRepository(prisma, Number(params.id_instansi), buildPayload(body, user_modified));
   await forgetByPattern(CACHE_PATTERN);

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

export const deleteService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as ParamsDaftarMitra;

   const deleted = await deleteRepository(prisma, Number(params.id_instansi));
   await forgetByPattern(CACHE_PATTERN);

   try {
      await deleteGoogleDriveFile(deleted.link_file_mou);
   } catch (error) {
      request.log.error(error, "Gagal menghapus berkas MoU dari Google Drive.");
   }

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

export const getDetailService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as ParamsDaftarMitra;

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDetailRepository(prisma, Number(params.id_instansi)),
   });

   return reply.send({
      success: true,
      data: data ?? {},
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

export const cariWilayahService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as { search: string };
   const search = sanitizeString(query.search) ?? "";

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await cariWilayahRepository(prisma, search),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const uploadMouService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const user_modified = request.user?.preferred_username;
   const data = await request.file();

   if (!data) {
      return reply.status(400).send({
         success: false,
         message: "Validasi gagal",
         errors: { file_mou: "Tidak ada berkas yang diunggah." },
      });
   }

   const id_instansi = Number(readMultipartField(data.fields, "id_instansi"));

   if (!Number.isInteger(id_instansi) || id_instansi < 1) {
      return reply.status(400).send({
         success: false,
         message: "Validasi gagal",
         errors: { id_instansi: "ID instansi tidak valid." },
      });
   }

   const existing = await getFileMouRepository(prisma, id_instansi);

   if (!existing) {
      return reply.status(404).send({
         success: false,
         message: "Data mitra tidak ditemukan.",
      });
   }

   let validatedUpload;

   try {
      validatedUpload = await readAndValidateUpload(data);
   } catch (error) {
      if (error instanceof UploadValidationError) {
         return reply.status(400).send({
            success: false,
            message: "Validasi gagal",
            errors: { file_mou: error.message },
         });
      }

      throw error;
   }

   const uploadedFile = await uploadFileToGoogleDrive({
      drive,
      file: Readable.from(validatedUpload.buffer),
      filename: validatedUpload.filename,
      mimeType: validatedUpload.mimeType,
      folderId: silahStorage["data-pelengkap"].mitra["daftar-mitra"],
   });

   await uploadMouRepository(prisma, id_instansi, {
      file_mou: validatedUpload.origFileName,
      link_file_mou: uploadedFile.viewLink,
      user_modified,
   });

   await forgetByPattern(CACHE_PATTERN);

   if (existing.link_file_mou) {
      try {
         await deleteGoogleDriveFile(existing.link_file_mou);
      } catch (error) {
         request.log.error(error, "Gagal menghapus berkas MoU lama dari Google Drive.");
      }
   }

   return reply.send({
      success: true,
      message: "Berkas MoU berhasil diunggah.",
      data: uploadedFile,
   });
};

type ParamsPosisiPekerjaanMitra = { id_posisi_pekerjaan_mitra: string };

type PosisiPekerjaanMitraBody = {
   id_instansi: number;
   id_posisi_pekerjaan: string;
   aktif: PosisiPekerjaanMitraPayload["aktif"];
};

const buildPosisiPekerjaanPayload = (body: PosisiPekerjaanMitraBody, user_modified: string | undefined): PosisiPekerjaanMitraPayload => ({
   id_instansi: Number(body.id_instansi),
   id_posisi_pekerjaan: body.id_posisi_pekerjaan,
   aktif: body.aktif,
   user_modified,
});

export const getAllPosisiPekerjaanService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as { id_instansi: number };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getAllPosisiPekerjaanRepository(prisma, Number(query.id_instansi)),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const createPosisiPekerjaanService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const user_modified = request.user?.preferred_username;
   const body = request.body as PosisiPekerjaanMitraBody;

   await createPosisiPekerjaanRepository(prisma, buildPosisiPekerjaanPayload(body, user_modified));
   await forgetByPattern(CACHE_PATTERN);

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
   });
};

export const updatePosisiPekerjaanService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const user_modified = request.user?.preferred_username;
   const body = request.body as PosisiPekerjaanMitraBody;
   const params = request.params as ParamsPosisiPekerjaanMitra;

   await updatePosisiPekerjaanRepository(prisma, params.id_posisi_pekerjaan_mitra, buildPosisiPekerjaanPayload(body, user_modified));
   await forgetByPattern(CACHE_PATTERN);

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

export const deletePosisiPekerjaanService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as ParamsPosisiPekerjaanMitra;

   await deletePosisiPekerjaanRepository(prisma, params.id_posisi_pekerjaan_mitra);
   await forgetByPattern(CACHE_PATTERN);

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

export const getDetailPosisiPekerjaanService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as ParamsPosisiPekerjaanMitra;

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDetailPosisiPekerjaanRepository(prisma, params.id_posisi_pekerjaan_mitra),
   });

   return reply.send({
      success: true,
      data: data ?? {},
   });
};

export const getFormOptionsPosisiPekerjaanService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getFormOptionsPosisiPekerjaanRepository(prisma),
   });

   return reply.send({
      success: true,
      data,
   });
};

type ParamsPembimbingInstansi = { id_pembimbing_instansi: string };

type PembimbingInstansiBody = {
   id_instansi: number;
   nama_pegawai: string;
   gelar_depan?: string | null;
   gelar_belakang?: string | null;
   jekel: PembimbingInstansiPayload["jekel"];
   id_agama?: number | null;
   telepon: string;
   telepon_alternatif?: string | null;
   email?: string | null;
   alamat?: string | null;
};

const buildPembimbingInstansiPayload = (body: PembimbingInstansiBody, user_modified: string | undefined): PembimbingInstansiPayload => ({
   id_instansi: Number(body.id_instansi),
   nama_pegawai: sanitizeString(body.nama_pegawai) ?? "",
   gelar_depan: sanitizeString(body.gelar_depan),
   gelar_belakang: sanitizeString(body.gelar_belakang),
   jekel: body.jekel,
   id_agama: body.id_agama ? Number(body.id_agama) : null,
   telepon: sanitizeString(body.telepon) ?? "",
   telepon_alternatif: sanitizeString(body.telepon_alternatif),
   email: sanitizeString(body.email),
   alamat: sanitizeString(body.alamat),
   user_modified,
});

export const getAllPembimbingInstansiService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as { id_instansi: number };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getAllPembimbingInstansiRepository(prisma, Number(query.id_instansi)),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const createPembimbingInstansiService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const user_modified = request.user?.preferred_username;
   const body = request.body as PembimbingInstansiBody;

   await createPembimbingInstansiRepository(prisma, buildPembimbingInstansiPayload(body, user_modified));
   await forgetByPattern(CACHE_PATTERN);

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
   });
};

export const updatePembimbingInstansiService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const user_modified = request.user?.preferred_username;
   const body = request.body as PembimbingInstansiBody;
   const params = request.params as ParamsPembimbingInstansi;

   await updatePembimbingInstansiRepository(prisma, params.id_pembimbing_instansi, buildPembimbingInstansiPayload(body, user_modified));
   await forgetByPattern(CACHE_PATTERN);

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

export const deletePembimbingInstansiService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as ParamsPembimbingInstansi;

   await deletePembimbingInstansiRepository(prisma, params.id_pembimbing_instansi);
   await forgetByPattern(CACHE_PATTERN);

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

export const getDetailPembimbingInstansiService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as ParamsPembimbingInstansi;

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDetailPembimbingInstansiRepository(prisma, params.id_pembimbing_instansi),
   });

   return reply.send({
      success: true,
      data: data ?? {},
   });
};

export const getFormOptionsPembimbingInstansiService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getFormOptionsPembimbingInstansiRepository(prisma),
   });

   return reply.send({
      success: true,
      data,
   });
};

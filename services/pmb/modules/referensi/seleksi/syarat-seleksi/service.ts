import { FastifyReply, FastifyRequest } from "fastify";
import { Readable } from "node:stream";
import { PrismaClient } from "../../../../../../generated/prisma/client";
import { readMultipartField } from "../../../../common/helper";
import { querystring } from "../../../../common/schema";
import { forgetByRequest, remember } from "../../../../helpers/redis/cache";
import { buildCacheKey } from "../../../../helpers/redis/cache-key";
import { deleteGoogleDriveFile, getDrive, uploadFileToGoogleDrive } from "../../../../lib/google-drive";
import { pmbStorage } from "../../../../lib/google-folder";
import { readAndValidateUpload, UploadValidationError } from "../../../../lib/upload";
import { SyaratSeleksiPayload } from "../../../../../types/syarat_seleksi";
import {
   createRepository,
   deleteRepository,
   getAllRepository,
   getDetailRepository,
   getFormOptionsRepository,
   getTemplateRepository,
   updateRepository,
   uploadTemplateRepository,
   type DetailInput,
} from "./repository";

type SyaratSeleksiBody = Pick<SyaratSeleksiPayload, "kode" | "nama" | "poin" | "tipe_syarat" | "id_kelompok_syarat"> & {
   detail?: DetailInput[];
};

const toDetail = (body: SyaratSeleksiBody): DetailInput[] =>
   (body.detail ?? []).map((item) => ({
      id: item.id,
      nama: item.nama,
      poin: Number(item.poin),
   }));

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const TEMPLATE_FOLDER_ID = pmbStorage.referensi.seleksi["syarat-seleksi"];

const toPayload = (body: SyaratSeleksiBody, username: string | undefined) => ({
   kode: body.kode,
   nama: body.nama,
   poin: Number(body.poin),
   tipe_syarat: body.tipe_syarat,
   id_kelompok_syarat: body.id_kelompok_syarat || null,
   user_modified: username,
});

export const getAllService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as querystring;

   const take = Number(query.limit) || 25;
   const filter = {
      take,
      skip: take * (Number(query.page) || 0),
      search: query.search?.trim() || undefined,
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
   const body = request.body as SyaratSeleksiBody;

   const created = await createRepository(prisma, toPayload(body, request.user?.preferred_username), toDetail(body));

   await forgetByRequest(request);

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
      data: { id: created.id },
   });
};

export const updateService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_syarat_seleksi: string };
   const body = request.body as SyaratSeleksiBody;

   await updateRepository(prisma, params.id_syarat_seleksi, toPayload(body, request.user?.preferred_username), toDetail(body));

   await forgetByRequest(request, true);

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

export const deleteService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_syarat_seleksi: string };

   const deleted = await deleteRepository(prisma, params.id_syarat_seleksi);

   await forgetByRequest(request, true);

   if (deleted.link_file_template) {
      try {
         await deleteGoogleDriveFile(deleted.link_file_template);
      } catch (error) {
         request.log.error(error, "Gagal menghapus berkas template syarat seleksi dari Google Drive.");
      }
   }

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

export const getDetailService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_syarat_seleksi: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDetailRepository(prisma, params.id_syarat_seleksi),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const uploadTemplateService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const data = await request.file();

   if (!data) {
      return reply.status(400).send({
         success: false,
         message: "Validasi gagal",
         errors: { file_template: "Tidak ada berkas yang diunggah." },
      });
   }

   const id_syarat_seleksi = readMultipartField(data.fields, "id_syarat_seleksi") ?? "";

   if (!UUID_PATTERN.test(id_syarat_seleksi)) {
      return reply.status(400).send({
         success: false,
         message: "Validasi gagal",
         errors: { id_syarat_seleksi: "ID syarat seleksi tidak valid." },
      });
   }

   const existing = await getTemplateRepository(prisma, id_syarat_seleksi);

   if (!existing) {
      return reply.status(404).send({
         success: false,
         message: "Data syarat seleksi tidak ditemukan.",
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
            errors: { file_template: error.message },
         });
      }

      throw error;
   }

   const uploadedFile = await uploadFileToGoogleDrive({
      drive: getDrive(),
      file: Readable.from(validatedUpload.buffer),
      filename: validatedUpload.filename,
      mimeType: validatedUpload.mimeType,
      folderId: TEMPLATE_FOLDER_ID,
   });

   await uploadTemplateRepository(prisma, id_syarat_seleksi, {
      file_template: validatedUpload.origFileName,
      link_file_template: uploadedFile.viewLink,
      user_modified: request.user?.preferred_username,
   });

   await forgetByRequest(request, true);

   if (existing.link_file_template) {
      try {
         await deleteGoogleDriveFile(existing.link_file_template);
      } catch (error) {
         request.log.error(error, "Gagal menghapus berkas template lama dari Google Drive.");
      }
   }

   return reply.send({
      success: true,
      message: "Berkas template berhasil diunggah.",
      data: uploadedFile,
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

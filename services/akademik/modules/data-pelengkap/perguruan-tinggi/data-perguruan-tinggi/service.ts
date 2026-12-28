import type { FastifyReply, FastifyRequest } from "fastify";
import { encode } from "html-entities";
import { PrismaClient } from "../../../../../../generated/prisma/client";
import { readMultipartField, sanitizeString } from "../../../../common/helper";
import { forgetByPattern, forgetByRequest, remember } from "../../../../helpers/redis/cache";
import { buildCacheKey } from "../../../../helpers/redis/cache-key";
import {
   getDetailRepository,
   getFormOptionsRepository,
   uploadSertifikatRepository,
   upsertRepository,
   type PerguruanTinggiUpsertPayload,
} from "./repository";
import { readAndValidateUpload } from "../../../../lib/upload";
import { drive, uploadFileToGoogleDrive } from "../../../../lib/google-drive";
import { Readable } from "node:stream";
import { silahStorage } from "../../../../lib/google-folder";

type PerguruanTinggiBody = {
   kode: string;
   nama: string;
   nama_en: string;
   nama_singkat: string;
   id_jenis_perguruan_tinggi: string;
   id_lembaga_naungan?: string | null;
   id_periode_berdiri?: number | null;
   nomor_sk_pendirian?: string | null;
   tanggal_sk_pendirian?: string | null;
   nip_rektor?: string | null;
   nama_rektor?: string | null;
   nip_warek_1?: string | null;
   nama_warek_1?: string | null;
   nip_warek_2?: string | null;
   nama_warek_2?: string | null;
   nip_warek_3?: string | null;
   nama_warek_3?: string | null;
   nip_warek_4?: string | null;
   nama_warek_4?: string | null;
   lembaga_akreditasi?: string | null;
   id_akreditasi?: string | null;
   nilai_akreditasi?: string | null;
   nomor_sk_akreditasi?: string | null;
   tanggal_sk_akreditasi?: string | null;
   tanggal_berlaku_akreditasi?: string | null;
   tanggal_berakhir_akreditasi?: string | null;
   sertifikat_akreditasi?: string | null;
   link_sertifikat_akreditasi?: string | null;
   visi?: string | null;
   misi?: string | null;
   alamat?: string | null;
   telepon?: string | null;
   email?: string | null;
   alamat_website?: string | null;
   fax?: string | null;
};

const toDateOrNull = (value: string | null | undefined): Date | null => {
   const cleaned = sanitizeString(value);

   return cleaned ? new Date(cleaned) : null;
};

const toNumberOrNull = (value: number | null | undefined): number | null => {
   return value === null || value === undefined ? null : Number(value);
};

const toEncodedOrNull = (value: string | null | undefined): string | null => {
   const cleaned = sanitizeString(value);

   return cleaned ? encode(cleaned) : null;
};

const mapPayload = (body: PerguruanTinggiBody, user_modified: string | undefined): PerguruanTinggiUpsertPayload => ({
   kode: sanitizeString(body.kode) ?? "",
   nama: sanitizeString(body.nama) ?? "",
   nama_en: sanitizeString(body.nama_en) ?? "",
   nama_singkat: sanitizeString(body.nama_singkat) ?? "",
   id_jenis_perguruan_tinggi: sanitizeString(body.id_jenis_perguruan_tinggi) ?? "",
   id_lembaga_naungan: sanitizeString(body.id_lembaga_naungan),
   id_periode_berdiri: toNumberOrNull(body.id_periode_berdiri),
   nomor_sk_pendirian: sanitizeString(body.nomor_sk_pendirian),
   tanggal_sk_pendirian: toDateOrNull(body.tanggal_sk_pendirian),
   nip_rektor: sanitizeString(body.nip_rektor),
   nama_rektor: sanitizeString(body.nama_rektor),
   nip_warek_1: sanitizeString(body.nip_warek_1),
   nama_warek_1: sanitizeString(body.nama_warek_1),
   nip_warek_2: sanitizeString(body.nip_warek_2),
   nama_warek_2: sanitizeString(body.nama_warek_2),
   nip_warek_3: sanitizeString(body.nip_warek_3),
   nama_warek_3: sanitizeString(body.nama_warek_3),
   nip_warek_4: sanitizeString(body.nip_warek_4),
   nama_warek_4: sanitizeString(body.nama_warek_4),
   lembaga_akreditasi: sanitizeString(body.lembaga_akreditasi),
   id_akreditasi: sanitizeString(body.id_akreditasi),
   nilai_akreditasi: sanitizeString(body.nilai_akreditasi),
   nomor_sk_akreditasi: sanitizeString(body.nomor_sk_akreditasi),
   tanggal_sk_akreditasi: toDateOrNull(body.tanggal_sk_akreditasi),
   tanggal_berlaku_akreditasi: toDateOrNull(body.tanggal_berlaku_akreditasi),
   tanggal_berakhir_akreditasi: toDateOrNull(body.tanggal_berakhir_akreditasi),
   sertifikat_akreditasi: sanitizeString(body.sertifikat_akreditasi),
   link_sertifikat_akreditasi: sanitizeString(body.link_sertifikat_akreditasi),
   visi: toEncodedOrNull(body.visi),
   misi: toEncodedOrNull(body.misi),
   alamat: sanitizeString(body.alamat),
   telepon: sanitizeString(body.telepon),
   email: sanitizeString(body.email),
   alamat_website: sanitizeString(body.alamat_website),
   fax: sanitizeString(body.fax),
   user_modified,
});

export const getDetailService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_perguruan_tinggi: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDetailRepository(prisma, params.id_perguruan_tinggi),
   });

   return reply.send({
      success: true,
      data: data ?? {},
   });
};

export const upsertService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_perguruan_tinggi: string };
   const body = request.body as PerguruanTinggiBody;
   const user_modified = request.user?.preferred_username;

   await upsertRepository(prisma, params.id_perguruan_tinggi, mapPayload(body, user_modified));

   await forgetByRequest(request);

   return reply.send({
      success: true,
      message: "Data berhasil disimpan.",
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

export const uploadSertifikatService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const data = await request.file();

   if (!data) {
      return reply.status(400).send({
         success: false,
         message: "Validasi gagal",
         errors: { sertifikat_akreditasi: "Tidak ada berkas yang diunggah." },
      });
   }

   const validatedUpload = await readAndValidateUpload(data);

   const uploadedFile = await uploadFileToGoogleDrive({
      drive,
      file: Readable.from(validatedUpload.buffer),
      filename: validatedUpload.filename,
      mimeType: validatedUpload.mimeType,
      folderId: silahStorage["data-pelengkap"]["perguruan-tinggi"]["data-perguruan-tinggi"],
   });

   const id_perguruan_tinggi = String(readMultipartField(data.fields, "id_perguruan_tinggi"));

   await uploadSertifikatRepository(prisma, id_perguruan_tinggi, {
      sertifikat_akreditasi: validatedUpload.origFileName,
      link_sertifikat_akreditasi: uploadedFile.viewLink,
   });

   await forgetByPattern(`GET:/data-pelengkap/perguruan-tinggi/data-perguruan-tinggi/${id_perguruan_tinggi}`);

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
      data: uploadedFile,
   });
};

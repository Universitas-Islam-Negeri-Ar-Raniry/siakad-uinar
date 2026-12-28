import { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../../../generated/prisma/client";
import { querystring } from "../../../../common/querystring";
import { forgetByPattern, remember } from "../../../../helpers/redis/cache";
import { buildCacheKey } from "../../../../helpers/redis/cache-key";
import {
   createRepository,
   deletePenanggungJawabRepository,
   deleteRepository,
   getAllRepository,
   getDetailRepository,
   getFilterOptionsRepository,
   getFormOptionsRepository,
   updateRepository,
   uploadDokumenRepository,
   upsertPenanggungJawabRepository,
} from "./repository";
import { AktivitasPrestasiPayload } from "../../../../../types/aktivitas_prestasi";
import { IyaTidak } from "../../../../../types/iya_tidak";
import { JenisKegiatanAktivitas } from "../../../../../types/jenis_kegiatan_aktivitas";
import { StatusValidAktivitas } from "../../../../../types/status_valid_aktivitas";
import { readMultipartField, sanitizeString } from "../../../../common/helper";
import { readAndValidateUpload } from "../../../../lib/upload";
import { drive, uploadFileToGoogleDrive } from "../../../../lib/google-drive";
import { Readable } from "node:stream";
import { silahStorage } from "../../../../lib/google-folder";
import { PenanggungJawabAktivitasPayload } from "../../../../../types/penanggung_jawab_aktivitas";

const mapPayload = (body: AktivitasPrestasiPayload): AktivitasPrestasiPayload => ({
   id_riwayat_pendidikan: body.id_riwayat_pendidikan,
   id_kelompok_aktivitas_mahasiswa: body.id_kelompok_aktivitas_mahasiswa,
   id_periode: Number(body.id_periode),
   nama_aktivitas: sanitizeString(body.nama_aktivitas) ?? "",
   nama_aktivitas_en: sanitizeString(body.nama_aktivitas_en) ?? undefined,
   id_tingkat_prestasi: Number(body.id_tingkat_prestasi),
   id_peringkat_aktivitas: body.id_peringkat_aktivitas,
   jenis_kegiatan: body.jenis_kegiatan as JenisKegiatanAktivitas,
   jabatan: sanitizeString(body.jabatan) ?? undefined,
   lokasi_aktivitas: sanitizeString(body.lokasi_aktivitas) ?? undefined,
   penyelenggara: sanitizeString(body.penyelenggara) ?? "",
   tanggal_mulai: new Date(body.tanggal_mulai),
   tanggal_selesai: new Date(body.tanggal_selesai),
   id_jenis_dokumen_pendukung: body.id_jenis_dokumen_pendukung,
   nomor_sk: sanitizeString(body.nomor_sk) ?? undefined,
   tanggal_sk: body.tanggal_sk ? new Date(body.tanggal_sk) : undefined,
   nama_dokumen_pendukung: sanitizeString(body.nama_dokumen_pendukung) ?? undefined,
   link_dokumen_pendukung: sanitizeString(body.link_dokumen_pendukung) ?? undefined,
   tanggal_pengajuan: new Date(body.tanggal_pengajuan),
   valid: body.valid as StatusValidAktivitas,
   tampil_di_skpi: (body.tampil_di_skpi ?? undefined) as IyaTidak | undefined,
   validator: sanitizeString(body.validator) ?? undefined,
   keterangan: sanitizeString(body.keterangan) ?? undefined,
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

export const createService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const user_modified = request.user?.preferred_username;
   const body = request.body as AktivitasPrestasiPayload & { penanggung_jawab_aktivitas: PenanggungJawabAktivitasPayload[] };

   let id = null;

   await prisma.$transaction(async (tx) => {
      const create = await createRepository(tx as PrismaClient, {
         ...mapPayload(body),
         user_modified,
      });

      const payloadPenanggungJawab: PenanggungJawabAktivitasPayload[] = body.penanggung_jawab_aktivitas?.map((item) => ({
         nip: sanitizeString(item.nip) ?? "",
         nama: sanitizeString(item.nama) ?? "",
         user_modified,
         id_aktivitas_prestasi: create?.id,
      }));

      await upsertPenanggungJawabRepository(tx as PrismaClient, payloadPenanggungJawab);

      id = create.id;
   });

   await forgetByPattern("GET:/kemahasiswaan/aktivitas/aktivitas-dan-prestasi*");

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
      data: {
         id,
      },
   });
};

export const updateService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const user_modified = request.user?.preferred_username;
   const body = request.body as AktivitasPrestasiPayload & { penanggung_jawab_aktivitas: PenanggungJawabAktivitasPayload[] };
   const params = request.params as { id_aktivitas_prestasi: string };

   await prisma.$transaction(async (tx) => {
      await updateRepository(tx as PrismaClient, params.id_aktivitas_prestasi, {
         ...mapPayload(body),
         user_modified,
      });

      const payloadPenanggungJawab: PenanggungJawabAktivitasPayload[] = body.penanggung_jawab_aktivitas?.map((item) => ({
         nip: sanitizeString(item.nip) ?? "",
         nama: sanitizeString(item.nama) ?? "",
         user_modified,
         id_aktivitas_prestasi: params.id_aktivitas_prestasi,
      }));

      await upsertPenanggungJawabRepository(tx as PrismaClient, payloadPenanggungJawab);
   });

   await forgetByPattern("GET:/kemahasiswaan/aktivitas/aktivitas-dan-prestasi*");

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
      data: {
         id: params.id_aktivitas_prestasi,
      },
   });
};

export const deleteService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_aktivitas_prestasi: string };

   await deleteRepository(prisma, params.id_aktivitas_prestasi);
   await forgetByPattern("GET:/kemahasiswaan/aktivitas/aktivitas-dan-prestasi*");

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

export const getDetailService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_aktivitas_prestasi: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDetailRepository(prisma, params.id_aktivitas_prestasi),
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

export const getFilterOptionsService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getFilterOptionsRepository(prisma),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const uploadDokumenService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const data = await request.file();

   if (!data) {
      return reply.status(400).send({
         success: false,
         message: "Validasi gagal",
         errors: { nama_dokumen_pendukung: "Tidak ada berkas yang diunggah." },
      });
   }

   const validatedUpload = await readAndValidateUpload(data);

   const uploadedFile = await uploadFileToGoogleDrive({
      drive,
      file: Readable.from(validatedUpload.buffer),
      filename: validatedUpload.filename,
      mimeType: validatedUpload.mimeType,
      folderId: silahStorage.kemahasiswaan.aktivitas["aktivitas-dan-prestasi"],
   });

   const id_aktivitas_prestasi = String(readMultipartField(data.fields, "id_aktivitas_prestasi"));

   await uploadDokumenRepository(prisma, id_aktivitas_prestasi, {
      nama_dokumen_pendukung: validatedUpload.origFileName,
      link_dokumen_pendukung: uploadedFile.viewLink,
   });

   await forgetByPattern(`GET:/kemahasiswaan/aktivitas/aktivitas-dan-prestasi/${id_aktivitas_prestasi}`);

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
      data: uploadedFile,
   });
};

export const deletePenanggungJawabService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_penanggung_jawab_aktivitas: string };
   const query = request.query as { id_aktivitas_prestasi: string };

   await deletePenanggungJawabRepository(prisma, params.id_penanggung_jawab_aktivitas);
   await forgetByPattern(`GET:/kemahasiswaan/aktivitas/aktivitas-dan-prestasi/${query.id_aktivitas_prestasi}`);

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

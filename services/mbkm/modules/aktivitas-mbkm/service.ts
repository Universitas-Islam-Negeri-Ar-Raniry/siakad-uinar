import { FastifyReply, FastifyRequest } from "fastify";
import { Readable } from "node:stream";
import { PrismaClient } from "../../../../generated/prisma/client";
import type { ProgramMbkm } from "../../../types/program_mbkm";
import { readMultipartField, sanitizeString } from "../../common/helper";
import { forgetByPattern, remember } from "../../helpers/redis/cache";
import { buildCacheKey } from "../../helpers/redis/cache-key";
import { deleteGoogleDriveFile, drive, uploadFileToGoogleDrive } from "../../lib/google-drive";
import { silahStorage } from "../../lib/google-folder";
import { readAndValidateUpload, UploadValidationError } from "../../lib/upload";
import {
   cariMahasiswaRepository,
   createManyMatakuliahKonversiRepository,
   createPembimbingRepository,
   createRepository,
   deleteMatakuliahKonversiRepository,
   deletePembimbingRepository,
   deleteRepository,
   getAllMatakuliahKonversiRepository,
   getAllPembimbingRepository,
   getDetailPembimbingRepository,
   getPembimbingAktivitasIdRepository,
   getPembimbingFormOptionsRepository,
   isJenisPembimbingExistsRepository,
   isPembimbingKeExistsRepository,
   isPembimbingExistsRepository,
   updatePembimbingRepository,
   getMatakuliahKonversiFormOptionsRepository,
   getRiwayatPendidikanAktivitasRepository,
   getAllRepository,
   getDetailMatakuliahKonversiRepository,
   getDetailRepository,
   getFilePendukungRepository,
   getFormOptionsRepository,
   uploadFilePendukungRepository,
   getPosisiPekerjaanMitraRepository,
   isAktivitasExistsRepository,
   updateRepository,
} from "./repository";
import type {
   AktivitasMbkmData,
   AktivitasMbkmFilter,
   MatakuliahKonversiMbkmFilter,
   PembimbingAktivitasMbkmData,
   PembimbingAktivitasMbkmFilter,
} from "./repository";
import { encode } from "html-entities";

const CACHE_PATTERN = "GET:/aktivitas-mbkm*";

type AktivitasMbkmParams = { id_aktivitas_mbkm: string };

type AktivitasMbkmBody = {
   id_periode: number;
   id_jenis_aktivitas_mahasiswa: number;
   id_status_aktivitas_mbkm: string;
   id_riwayat_pendidikan: string;
   judul: string;
   judul_en?: string | null;
   program_mbkm: ProgramMbkm;
   tanggal_mulai: string;
   tanggal_selesai: string;
   deskripsi?: string | null;
   nomor_sk: string;
   tanggal_sk: string;
   capaian_dan_materi?: string | null;
   id_instansi: number;
   id_posisi_pekerjaan_mitra: string;
};

type ValidationErrors = Partial<Record<keyof AktivitasMbkmBody, string>>;

const validateBody = async (prisma: PrismaClient, body: AktivitasMbkmBody): Promise<ValidationErrors> => {
   const errors: ValidationErrors = {};

   if (body.tanggal_selesai < body.tanggal_mulai) {
      errors.tanggal_selesai = "Tanggal selesai tidak boleh sebelum tanggal mulai.";
   }

   const posisi = await getPosisiPekerjaanMitraRepository(prisma, body.id_posisi_pekerjaan_mitra);
   if (!posisi) {
      errors.id_posisi_pekerjaan_mitra = "Posisi pekerjaan mitra tidak ditemukan.";
   } else if (posisi.id_instansi !== Number(body.id_instansi)) {
      errors.id_posisi_pekerjaan_mitra = "Posisi pekerjaan tidak sesuai dengan instansi yang dipilih.";
   }

   return errors;
};

const buildData = (body: AktivitasMbkmBody, user_modified?: string): AktivitasMbkmData => {
   const deskripsi = sanitizeString(body.deskripsi);
   const capaian_dan_materi = encode(sanitizeString(body.capaian_dan_materi));

   return {
      id_periode: Number(body.id_periode),
      id_jenis_aktivitas_mahasiswa: Number(body.id_jenis_aktivitas_mahasiswa),
      id_status_aktivitas_mbkm: body.id_status_aktivitas_mbkm,
      id_riwayat_pendidikan: body.id_riwayat_pendidikan,
      judul: sanitizeString(body.judul) ?? "",
      judul_en: sanitizeString(body.judul_en),
      program_mbkm: body.program_mbkm,
      tanggal_mulai: new Date(body.tanggal_mulai),
      tanggal_selesai: new Date(body.tanggal_selesai),
      deskripsi: deskripsi ? encode(deskripsi) : null,
      nomor_sk: sanitizeString(body.nomor_sk) ?? "",
      tanggal_sk: new Date(body.tanggal_sk),
      capaian_dan_materi: capaian_dan_materi ? encode(capaian_dan_materi) : null,
      id_instansi: Number(body.id_instansi),
      id_posisi_pekerjaan_mitra: body.id_posisi_pekerjaan_mitra,
      user_modified,
   };
};

const validationFailed = (
   reply: FastifyReply,
   errors: ValidationErrors | MatakuliahKonversiValidationErrors | PembimbingValidationErrors,
) =>
   reply.status(400).send({
      success: false,
      message: "Validasi gagal",
      errors,
   });

const aktivitasNotFound = (reply: FastifyReply) =>
   reply.status(404).send({
      success: false,
      message: "Data aktivitas MBKM tidak ditemukan.",
   });

export const getAllService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as AktivitasMbkmFilter;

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

export const getDetailService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as AktivitasMbkmParams;

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDetailRepository(prisma, params.id_aktivitas_mbkm),
   });

   if (!data) return aktivitasNotFound(reply);

   return reply.send({
      success: true,
      data,
   });
};

export const createService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const user_modified = request.user?.preferred_username;
   const body = request.body as AktivitasMbkmBody;

   const errors = await validateBody(prisma, body);
   if (Object.keys(errors).length) return validationFailed(reply, errors);

   const created = await createRepository(prisma, buildData(body, user_modified));
   await forgetByPattern(CACHE_PATTERN);

   // `data.id` dipakai frontend untuk mengunggah file pendukung setelah data tersimpan.
   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
      data: created,
   });
};

export const updateService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const user_modified = request.user?.preferred_username;
   const body = request.body as AktivitasMbkmBody;
   const params = request.params as AktivitasMbkmParams;

   if (!(await isAktivitasExistsRepository(prisma, params.id_aktivitas_mbkm))) return aktivitasNotFound(reply);

   const errors = await validateBody(prisma, body);
   if (Object.keys(errors).length) return validationFailed(reply, errors);

   await updateRepository(prisma, params.id_aktivitas_mbkm, buildData(body, user_modified));
   await forgetByPattern(CACHE_PATTERN);

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

export const deleteService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as AktivitasMbkmParams;

   if (!(await isAktivitasExistsRepository(prisma, params.id_aktivitas_mbkm))) return aktivitasNotFound(reply);

   const deleted = await deleteRepository(prisma, params.id_aktivitas_mbkm);
   await forgetByPattern(CACHE_PATTERN);

   try {
      await deleteGoogleDriveFile(deleted.link_file_pendukung);
   } catch (error) {
      request.log.error(error, "Gagal menghapus file pendukung dari Google Drive.");
   }

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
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

export const cariMahasiswaService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as { search: string };
   const search = sanitizeString(query.search) ?? "";

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await cariMahasiswaRepository(prisma, search),
   });

   return reply.send({
      success: true,
      data,
   });
};

const isUuid = (value: string): boolean => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);

export const uploadFilePendukungService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const user_modified = request.user?.preferred_username;
   const data = await request.file();

   if (!data) {
      return reply.status(400).send({
         success: false,
         message: "Validasi gagal",
         errors: { file_pendukung: "Tidak ada berkas yang diunggah." },
      });
   }

   const id_aktivitas_mbkm = readMultipartField(data.fields, "id_aktivitas_mbkm") ?? "";

   if (!isUuid(id_aktivitas_mbkm)) {
      return reply.status(400).send({
         success: false,
         message: "Validasi gagal",
         errors: { id_aktivitas_mbkm: "ID aktivitas MBKM tidak valid." },
      });
   }

   const existing = await getFilePendukungRepository(prisma, id_aktivitas_mbkm);
   if (!existing) return aktivitasNotFound(reply);

   let validatedUpload;

   try {
      validatedUpload = await readAndValidateUpload(data);
   } catch (error) {
      if (error instanceof UploadValidationError) {
         return reply.status(400).send({
            success: false,
            message: "Validasi gagal",
            errors: { file_pendukung: error.message },
         });
      }

      throw error;
   }

   const uploadedFile = await uploadFileToGoogleDrive({
      drive,
      file: Readable.from(validatedUpload.buffer),
      filename: validatedUpload.filename,
      mimeType: validatedUpload.mimeType,
      folderId: silahStorage["aktivitas-mbkm"],
   });

   await uploadFilePendukungRepository(prisma, id_aktivitas_mbkm, {
      file_pendukung: validatedUpload.origFileName,
      link_file_pendukung: uploadedFile.viewLink,
      user_modified,
   });

   await forgetByPattern(CACHE_PATTERN);

   // Berkas lama dihapus setelah berkas baru tersimpan agar data tidak kehilangan lampiran bila upload gagal.
   if (existing.link_file_pendukung) {
      try {
         await deleteGoogleDriveFile(existing.link_file_pendukung);
      } catch (error) {
         request.log.error(error, "Gagal menghapus file pendukung lama dari Google Drive.");
      }
   }

   return reply.send({
      success: true,
      message: "File pendukung berhasil diunggah.",
      data: uploadedFile,
   });
};

type MatakuliahKonversiMbkmParams = { id_matakuliah_konversi_mbkm: string };

type MatakuliahKonversiMbkmBody = {
   id_aktivitas_mbkm: string;
   id_matakuliah_kurikulum: string[];
};

type MatakuliahKonversiValidationErrors = Partial<Record<keyof MatakuliahKonversiMbkmBody, string>>;

const matakuliahKonversiNotFound = (reply: FastifyReply) =>
   reply.status(404).send({
      success: false,
      message: "Data mata kuliah konversi tidak ditemukan.",
   });

export const getAllMatakuliahKonversiService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as MatakuliahKonversiMbkmFilter;

   const take = Number(query.limit) || 25;
   const filter = {
      ...query,
      take,
      skip: take * (Number(query.page) || 0),
   };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getAllMatakuliahKonversiRepository(prisma, filter),
   });

   return reply.send({
      success: true,
      ...data,
   });
};

export const getDetailMatakuliahKonversiService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as MatakuliahKonversiMbkmParams;

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDetailMatakuliahKonversiRepository(prisma, params.id_matakuliah_konversi_mbkm),
   });

   if (!data) return matakuliahKonversiNotFound(reply);

   return reply.send({
      success: true,
      data,
   });
};

export const createMatakuliahKonversiService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const user_modified = request.user?.preferred_username;
   const { id_aktivitas_mbkm, id_matakuliah_kurikulum } = request.body as MatakuliahKonversiMbkmBody;

   const riwayat = await getRiwayatPendidikanAktivitasRepository(prisma, id_aktivitas_mbkm);
   if (!riwayat) return aktivitasNotFound(reply);

   // Mata kuliah yang dipilih harus termasuk opsi yang sah: kurikulum prodi mahasiswa dan belum dikonversi pada aktivitas ini.
   const allowed = await getMatakuliahKonversiFormOptionsRepository(prisma, id_aktivitas_mbkm, riwayat);
   const allowedIds = new Set(allowed.map((item) => item.id));
   const invalidIds = id_matakuliah_kurikulum.filter((id) => !allowedIds.has(id));

   if (invalidIds.length) {
      return validationFailed(reply, {
         id_matakuliah_kurikulum: "Sebagian mata kuliah tidak ditemukan pada kurikulum mahasiswa atau sudah ditambahkan.",
      } satisfies MatakuliahKonversiValidationErrors);
   }

   await createManyMatakuliahKonversiRepository(
      prisma,
      id_matakuliah_kurikulum.map((id) => ({ id_aktivitas_mbkm, id_matakuliah_kurikulum: id, user_modified })),
   );
   await forgetByPattern(CACHE_PATTERN);

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
   });
};

export const deleteMatakuliahKonversiService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as MatakuliahKonversiMbkmParams;

   const existing = await getDetailMatakuliahKonversiRepository(prisma, params.id_matakuliah_konversi_mbkm);
   if (!existing) return matakuliahKonversiNotFound(reply);

   await deleteMatakuliahKonversiRepository(prisma, params.id_matakuliah_konversi_mbkm);
   await forgetByPattern(CACHE_PATTERN);

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

export const getMatakuliahKonversiFormOptionsService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const { id_aktivitas_mbkm } = request.query as { id_aktivitas_mbkm: string };

   const riwayat = await getRiwayatPendidikanAktivitasRepository(prisma, id_aktivitas_mbkm);
   if (!riwayat) return aktivitasNotFound(reply);

   const matakuliah_kurikulum = await remember({
      key: buildCacheKey(request),
      callback: async () => await getMatakuliahKonversiFormOptionsRepository(prisma, id_aktivitas_mbkm, riwayat),
   });

   return reply.send({
      success: true,
      data: { matakuliah_kurikulum },
   });
};

type PembimbingAktivitasMbkmParams = { id_pembimbing_aktivitas_mbkm: string };

type PembimbingAktivitasMbkmBody = {
   id_aktivitas_mbkm: string;
   id_jenis_pembimbing: string;
   nip: string;
   nama: string;
   telepon?: string | null;
   email?: string | null;
   pembimbing_ke: number;
};

type PembimbingValidationErrors = Partial<Record<keyof PembimbingAktivitasMbkmBody, string>>;

const pembimbingNotFound = (reply: FastifyReply) =>
   reply.status(404).send({
      success: false,
      message: "Data pembimbing aktivitas MBKM tidak ditemukan.",
   });

const validatePembimbingBody = async (
   prisma: PrismaClient,
   body: PembimbingAktivitasMbkmBody,
   excludeId?: string,
): Promise<PembimbingValidationErrors> => {
   const errors: PembimbingValidationErrors = {};

   const [aktivitasExists, jenisPembimbingExists, pembimbingKeExists] = await Promise.all([
      isAktivitasExistsRepository(prisma, body.id_aktivitas_mbkm),
      isJenisPembimbingExistsRepository(prisma, body.id_jenis_pembimbing),
      isPembimbingKeExistsRepository(prisma, body.id_aktivitas_mbkm, Number(body.pembimbing_ke), excludeId),
   ]);

   if (!aktivitasExists) errors.id_aktivitas_mbkm = "Aktivitas MBKM tidak ditemukan.";
   if (!jenisPembimbingExists) errors.id_jenis_pembimbing = "Jenis pembimbing tidak ditemukan.";
   if (pembimbingKeExists) errors.pembimbing_ke = `Pembimbing ke-${body.pembimbing_ke} sudah ada pada aktivitas ini.`;

   return errors;
};

const buildPembimbingData = (body: PembimbingAktivitasMbkmBody, user_modified?: string): PembimbingAktivitasMbkmData => ({
   id_aktivitas_mbkm: body.id_aktivitas_mbkm,
   id_jenis_pembimbing: body.id_jenis_pembimbing,
   nip: sanitizeString(body.nip) ?? "",
   nama: sanitizeString(body.nama) ?? "",
   telepon: sanitizeString(body.telepon),
   email: sanitizeString(body.email),
   pembimbing_ke: Number(body.pembimbing_ke),
   user_modified,
});

export const getAllPembimbingService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as PembimbingAktivitasMbkmFilter;

   const take = Number(query.limit) || 25;
   const filter = {
      ...query,
      take,
      skip: take * (Number(query.page) || 0),
   };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getAllPembimbingRepository(prisma, filter),
   });

   return reply.send({
      success: true,
      ...data,
   });
};

export const getDetailPembimbingService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as PembimbingAktivitasMbkmParams;

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDetailPembimbingRepository(prisma, params.id_pembimbing_aktivitas_mbkm),
   });

   if (!data) return pembimbingNotFound(reply);

   return reply.send({
      success: true,
      data,
   });
};

export const getPembimbingFormOptionsService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getPembimbingFormOptionsRepository(prisma),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const createPembimbingService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const user_modified = request.user?.preferred_username;
   const body = request.body as PembimbingAktivitasMbkmBody;

   const errors = await validatePembimbingBody(prisma, body);
   if (Object.keys(errors).length) return validationFailed(reply, errors);

   await createPembimbingRepository(prisma, buildPembimbingData(body, user_modified));
   await forgetByPattern(CACHE_PATTERN);

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
   });
};

export const updatePembimbingService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const user_modified = request.user?.preferred_username;
   const params = request.params as PembimbingAktivitasMbkmParams;

   const id_aktivitas_mbkm = await getPembimbingAktivitasIdRepository(prisma, params.id_pembimbing_aktivitas_mbkm);
   if (!id_aktivitas_mbkm) return pembimbingNotFound(reply);

   // Pembimbing tidak boleh dipindah ke aktivitas lain; nilai dari body diganti dengan aktivitas asal.
   const body: PembimbingAktivitasMbkmBody = { ...(request.body as PembimbingAktivitasMbkmBody), id_aktivitas_mbkm };

   const errors = await validatePembimbingBody(prisma, body, params.id_pembimbing_aktivitas_mbkm);
   if (Object.keys(errors).length) return validationFailed(reply, errors);

   await updatePembimbingRepository(prisma, params.id_pembimbing_aktivitas_mbkm, buildPembimbingData(body, user_modified));
   await forgetByPattern(CACHE_PATTERN);

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

export const deletePembimbingService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as PembimbingAktivitasMbkmParams;

   if (!(await isPembimbingExistsRepository(prisma, params.id_pembimbing_aktivitas_mbkm))) return pembimbingNotFound(reply);

   await deletePembimbingRepository(prisma, params.id_pembimbing_aktivitas_mbkm);
   await forgetByPattern(CACHE_PATTERN);

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

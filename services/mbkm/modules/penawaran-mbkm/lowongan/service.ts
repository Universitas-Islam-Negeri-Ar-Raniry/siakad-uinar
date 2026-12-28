import { FastifyReply, FastifyRequest } from "fastify";
import { Prisma, PrismaClient } from "../../../../../generated/prisma/client";
import type { ProgramMbkm } from "../../../../types/program_mbkm";
import { sanitizeString } from "../../../common/helper";
import { forgetByPattern, remember } from "../../../helpers/redis/cache";
import { buildCacheKey } from "../../../helpers/redis/cache-key";
import {
   createPembimbingRepository,
   createRepository,
   deletePembimbingRepository,
   deleteRepository,
   getAllPembimbingRepository,
   getAllRepository,
   getDetailPembimbingRepository,
   getDetailRepository,
   getFormOptionsRepository,
   getKuotaRepository,
   getLastKodeRepository,
   isLowonganExistsRepository,
   updatePembimbingRepository,
   updateRepository,
} from "./repository";
import type { LowonganMbkmData, LowonganMbkmFilter, PembimbingMbkmData, PembimbingMbkmFilter } from "./repository";
import { encode } from "html-entities";
import { randomUUID } from "node:crypto";

const CACHE_PATTERN = "GET:/penawaran-mbkm/lowongan*";

const KODE_PREFIX = "LWG";
const KODE_DIGIT = 4;
const MAX_PERCOBAAN_KODE = 5;

type LowonganMbkmParams = { id_lowongan_mbkm: string };

type LowonganMbkmBody = {
   id_periode: number;
   id_unit_pengampu: string;
   id_unit_pelaksana: string;
   id_jenis_aktivitas_mahasiswa: number;
   judul: string;
   program_mbkm: ProgramMbkm;
   tanggal_mulai: string;
   tanggal_selesai?: string | null;
   durasi_aktivitas?: string | null;
   kuota: number;
   id_instansi_tujuan: number;
   tanggal_awal_pendaftaran: string;
   tanggal_akhir_pendaftaran: string;
   nomor_sk?: string | null;
   tanggal_sk?: string | null;
   deskripsi?: string | null;
   capaian_dan_materi?: string | null;
};

type ValidationErrors = Partial<Record<keyof LowonganMbkmBody, string>>;

const toDate = (value?: string | null): Date | null => (value ? new Date(value) : null);

const validateBody = (body: LowonganMbkmBody): ValidationErrors => {
   const errors: ValidationErrors = {};

   if (body.tanggal_selesai && body.tanggal_selesai < body.tanggal_mulai) {
      errors.tanggal_selesai = "Tanggal selesai tidak boleh sebelum tanggal mulai.";
   }

   if (body.tanggal_akhir_pendaftaran < body.tanggal_awal_pendaftaran) {
      errors.tanggal_akhir_pendaftaran = "Tanggal akhir pendaftaran tidak boleh sebelum tanggal awal pendaftaran.";
   }

   return errors;
};

const buildData = (body: LowonganMbkmBody, sisa_kuota: number, user_modified?: string): LowonganMbkmData => ({
   id_periode: Number(body.id_periode),
   id_unit_pengampu: body.id_unit_pengampu,
   id_unit_pelaksana: body.id_unit_pelaksana,
   id_jenis_aktivitas_mahasiswa: Number(body.id_jenis_aktivitas_mahasiswa),
   judul: sanitizeString(body.judul) ?? "",
   program_mbkm: body.program_mbkm,
   tanggal_mulai: new Date(body.tanggal_mulai),
   tanggal_selesai: toDate(body.tanggal_selesai),
   durasi_aktivitas: sanitizeString(body.durasi_aktivitas),
   kuota: Number(body.kuota),
   sisa_kuota,
   id_instansi_tujuan: Number(body.id_instansi_tujuan),
   tanggal_awal_pendaftaran: new Date(body.tanggal_awal_pendaftaran),
   tanggal_akhir_pendaftaran: new Date(body.tanggal_akhir_pendaftaran),
   nomor_sk: sanitizeString(body.nomor_sk),
   tanggal_sk: toDate(body.tanggal_sk),
   deskripsi: encode(sanitizeString(body.deskripsi)),
   capaian_dan_materi: encode(sanitizeString(body.capaian_dan_materi)),
   user_modified,
});

/** Kode lowongan berurutan per periode, contoh: LWG-20261-0001. */
const generateKode = async (prisma: PrismaClient, id_periode: number): Promise<string> => {
   const prefix = `${KODE_PREFIX}-${id_periode}-`;
   const lastKode = await getLastKodeRepository(prisma, prefix);
   const lastNumber = lastKode ? Number(lastKode.slice(prefix.length)) || 0 : 0;

   return `${prefix}${String(lastNumber + 1).padStart(KODE_DIGIT, "0")}`;
};

const isDuplicateError = (error: unknown): boolean => error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002";

export const getAllService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as LowonganMbkmFilter;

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
   const body = request.body as LowonganMbkmBody;

   const errors = validateBody(body);
   if (Object.keys(errors).length) {
      return reply.status(400).send({
         success: false,
         message: "Validasi gagal",
         errors,
      });
   }

   const data = buildData(body, Number(body.kuota), user_modified);

   // Kode bersifat unik; bila bentrok karena penyimpanan bersamaan, generate ulang.
   for (let percobaan = 1; ; percobaan++) {
      try {
         await createRepository(prisma, { ...data, kode: await generateKode(prisma, data.id_periode) });
         break;
      } catch (error) {
         if (!isDuplicateError(error) || percobaan >= MAX_PERCOBAAN_KODE) throw error;
      }
   }
   await forgetByPattern(CACHE_PATTERN);

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
   });
};

export const updateService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const user_modified = request.user?.preferred_username;
   const body = request.body as LowonganMbkmBody;
   const params = request.params as LowonganMbkmParams;

   const errors = validateBody(body);
   if (Object.keys(errors).length) {
      return reply.status(400).send({
         success: false,
         message: "Validasi gagal",
         errors,
      });
   }

   const existing = await getKuotaRepository(prisma, params.id_lowongan_mbkm);
   if (!existing) {
      return reply.status(404).send({
         success: false,
         message: "Data lowongan tidak ditemukan.",
      });
   }

   // Sisa kuota mengikuti selisih perubahan kuota agar slot yang sudah terpakai tetap terhitung.
   const kuotaLama = Number(existing.kuota);
   const sisaLama = existing.sisa_kuota === null ? kuotaLama : Number(existing.sisa_kuota);
   const sisa_kuota = Math.max(0, sisaLama + (Number(body.kuota) - kuotaLama));

   await updateRepository(prisma, params.id_lowongan_mbkm, buildData(body, sisa_kuota, user_modified));
   await forgetByPattern(CACHE_PATTERN);

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

export const deleteService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as LowonganMbkmParams;

   await deleteRepository(prisma, params.id_lowongan_mbkm);
   await forgetByPattern(CACHE_PATTERN);

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

export const getDetailService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as LowonganMbkmParams;

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDetailRepository(prisma, params.id_lowongan_mbkm),
   });

   if (!data) {
      return reply.status(404).send({
         success: false,
         message: "Data lowongan tidak ditemukan.",
      });
   }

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

type PembimbingMbkmParams = { id_pembimbing_mbkm: string };

type PembimbingMbkmBody = {
   id_lowongan_mbkm: string;
   nip: string;
   nama: string;
   pembimbing_ke: number;
};

const buildPembimbingData = (body: PembimbingMbkmBody, user_modified?: string): PembimbingMbkmData => ({
   id_lowongan_mbkm: body.id_lowongan_mbkm,
   nip: sanitizeString(body.nip) ?? "",
   nama: sanitizeString(body.nama) ?? "",
   pembimbing_ke: Number(body.pembimbing_ke),
   user_modified,
});

const pembimbingNotFound = (reply: FastifyReply) =>
   reply.status(404).send({
      success: false,
      message: "Data pembimbing tidak ditemukan.",
   });

const lowonganNotFound = (reply: FastifyReply) =>
   reply.status(404).send({
      success: false,
      message: "Data lowongan tidak ditemukan.",
   });

export const getAllPembimbingService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const filter = request.query as PembimbingMbkmFilter;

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
   const params = request.params as PembimbingMbkmParams;

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDetailPembimbingRepository(prisma, params.id_pembimbing_mbkm),
   });

   if (!data) return pembimbingNotFound(reply);

   return reply.send({
      success: true,
      data,
   });
};

export const createPembimbingService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const user_modified = request.user?.preferred_username;
   const body = request.body as PembimbingMbkmBody;

   if (!(await isLowonganExistsRepository(prisma, body.id_lowongan_mbkm))) return lowonganNotFound(reply);

   await createPembimbingRepository(prisma, { id: randomUUID(), ...buildPembimbingData(body, user_modified) });
   await forgetByPattern(CACHE_PATTERN);

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
   });
};

export const updatePembimbingService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const user_modified = request.user?.preferred_username;
   const body = request.body as PembimbingMbkmBody;
   const params = request.params as PembimbingMbkmParams;

   const [existing, lowonganExists] = await Promise.all([
      getDetailPembimbingRepository(prisma, params.id_pembimbing_mbkm),
      isLowonganExistsRepository(prisma, body.id_lowongan_mbkm),
   ]);

   if (!existing) return pembimbingNotFound(reply);
   if (!lowonganExists) return lowonganNotFound(reply);

   await updatePembimbingRepository(prisma, params.id_pembimbing_mbkm, buildPembimbingData(body, user_modified));
   await forgetByPattern(CACHE_PATTERN);

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

export const deletePembimbingService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as PembimbingMbkmParams;

   const existing = await getDetailPembimbingRepository(prisma, params.id_pembimbing_mbkm);
   if (!existing) return pembimbingNotFound(reply);

   await deletePembimbingRepository(prisma, params.id_pembimbing_mbkm);
   await forgetByPattern(CACHE_PATTERN);

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

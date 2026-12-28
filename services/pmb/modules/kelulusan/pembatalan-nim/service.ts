import type { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../../generated/prisma/client";
import type { querystring } from "../../../common/schema";
import { forgetByPattern, remember } from "../../../helpers/redis/cache";
import { buildCacheKey } from "../../../helpers/redis/cache-key";
import { POLA_CACHE_DAFTAR_ULANG } from "../../daftar-ulang/aturan";
import { POLA_CACHE_GENERATE } from "../generate-mahasiswa/aturan";
import { getFormOptionsRepository } from "../registrasi-ulang/repository";
import { filterDariQuery } from "./aturan";
import { batalkanNimRepository, getAllRepository, getDampakRepository } from "./repository";

type QueryPembatalan = querystring & Record<string, string | undefined>;
type ParamsPendaftar = { id_pendaftar: string };
type BodyBatalkan = { alasan: string; konfirmasi_nim: string };

const TTL_FORM_OPTIONS = 60;
const PESAN_TIDAK_ADA = "Data pendaftar tidak ditemukan.";

const gagal = (reply: FastifyReply, status: number, message: string, extra: Record<string, unknown> = {}) =>
   reply.status(status).send({ success: false, message, ...extra });

const lupakanCache = async () => {
   await Promise.all([...POLA_CACHE_DAFTAR_ULANG, ...POLA_CACHE_GENERATE].map((pola) => forgetByPattern(pola)));
};

export const getAllService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as QueryPembatalan;

   const take = Number(query.limit) || 25;
   const filter = { ...filterDariQuery(query), take, skip: take * (Number(query.page) || 0) };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getAllRepository(prisma, filter),
   });

   return reply.send({ success: true, ...data });
};

export const getFormOptionsService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const data = await remember({
      key: buildCacheKey(request),
      ttl: TTL_FORM_OPTIONS,
      callback: async () => await getFormOptionsRepository(prisma),
   });

   return reply.send({ success: true, data });
};

export const getDampakService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const { id_pendaftar } = request.params as ParamsPendaftar;

   const hasil = await getDampakRepository(prisma, id_pendaftar);
   if (!hasil) return gagal(reply, 404, PESAN_TIDAK_ADA);
   if ("tolak" in hasil) return gagal(reply, 409, hasil.tolak);

   return reply.send({ success: true, data: hasil });
};

/** Batalkan NIM (pengunduran diri). Tidak bisa diurungkan. */
export const batalkanNimService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const { id_pendaftar } = request.params as ParamsPendaftar;
   const body = request.body as BodyBatalkan;

   const alasan = body.alasan.trim();
   if (!alasan) return gagal(reply, 400, "Validasi gagal", { errors: { alasan: "Alasan pembatalan wajib diisi." } });

   const user = request.user?.preferred_username ?? null;
   const hasil = await batalkanNimRepository(prisma, { id_pendaftar, alasan, konfirmasi_nim: body.konfirmasi_nim, user });

   if (hasil.status === "TIDAK_ADA") return gagal(reply, 404, PESAN_TIDAK_ADA);
   if (hasil.status === "TOLAK") {
      if (hasil.field) return gagal(reply, hasil.kode, "Validasi gagal", { errors: { [hasil.field]: hasil.pesan } });
      return gagal(reply, hasil.kode, hasil.pesan);
   }

   await lupakanCache();
   return reply.send({
      success: true,
      message: `NIM ${hasil.nim} dibatalkan.`,
      data: { nim: hasil.nim, riwayat_dihapus: hasil.riwayat_dihapus, biodata_dihapus: hasil.biodata_dihapus },
   });
};

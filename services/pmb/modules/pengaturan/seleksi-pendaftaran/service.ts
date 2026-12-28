import { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../../generated/prisma/client";
import { querystring } from "../../../common/schema";
import { forgetByPattern, forgetByRequest, remember } from "../../../helpers/redis/cache";
import { buildCacheKey, buildCachePattern } from "../../../helpers/redis/cache-key";
import { deleteJadwalSeleksiPendaftaranRepository, jumlahPesertaJadwalRepository, PESAN_JADWAL_PUNYA_PESERTA } from "../periode-pendaftaran/repository";
import { saveJadwalSeleksiPendaftaran } from "../periode-pendaftaran/service";
import { getAllRepository, getFormOptionsRepository, getKunciJadwalSeleksiRepository } from "./repository";

type JadwalSeleksiPendaftaranQuery = querystring & {
   id_periode_pendaftaran?: string;
   id_jenis_seleksi?: string;
   id_jenis_program_periode_pendaftaran?: string;
};

type JadwalSeleksiPendaftaranBody = {
   tanggal_mulai: string;
   tanggal_selesai: string;
   jam_mulai: string;
   jam_selesai: string;
};

const notFound = (reply: FastifyReply) =>
   reply.status(404).send({
      success: false,
      message: "Data jadwal seleksi tidak ditemukan.",
   });

/**
 * Data yang sama juga tampil di bawah `/periode-pendaftaran` (list, detail, dan tab jadwal seleksi) dan `/jadwal-seleksi`,
 * jadi cache GET di sana ikut dihapus selain cache modul ini.
 */
const forgetCache = async (request: FastifyRequest) => {
   await forgetByRequest(request, true);

   const pattern = buildCachePattern(request);

   await Promise.all(
      ["/periode-pendaftaran", "/jadwal-seleksi"].map(
         async (prefix) => await forgetByPattern(`${pattern.replace(/\/seleksi-pendaftaran.*$/, prefix)}*`),
      ),
   );
};

export const getAllService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as JadwalSeleksiPendaftaranQuery;

   const take = Number(query.limit) || 25;
   const filter = {
      take,
      skip: take * (Number(query.page) || 0),
      search: query.search?.trim() || undefined,
      id_periode_pendaftaran: query.id_periode_pendaftaran || undefined,
      id_jenis_seleksi: query.id_jenis_seleksi || undefined,
      id_jenis_program_periode_pendaftaran: query.id_jenis_program_periode_pendaftaran || undefined,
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

/** Aturan validasi sama dengan ubah jadwal di detail periode pendaftaran; kunci jadwal diambil dari baris yang ada. */
export const updateService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_jadwal_seleksi_pendaftaran: string };

   const kunci = await getKunciJadwalSeleksiRepository(prisma, params.id_jadwal_seleksi_pendaftaran);
   if (!kunci) return notFound(reply);

   const failed = await saveJadwalSeleksiPendaftaran(
      prisma,
      params.id_jadwal_seleksi_pendaftaran,
      { ...(request.body as JadwalSeleksiPendaftaranBody), ...kunci },
      request.user?.preferred_username,
      reply,
   );
   if (failed) return failed;

   await forgetCache(request);

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

export const deleteService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_jadwal_seleksi_pendaftaran: string };

   if (await jumlahPesertaJadwalRepository(prisma, { id: params.id_jadwal_seleksi_pendaftaran })) {
      return reply.status(409).send({ success: false, message: PESAN_JADWAL_PUNYA_PESERTA });
   }

   const deleted = await deleteJadwalSeleksiPendaftaranRepository(prisma, params.id_jadwal_seleksi_pendaftaran);

   if (deleted === 0) return notFound(reply);

   await forgetCache(request);

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

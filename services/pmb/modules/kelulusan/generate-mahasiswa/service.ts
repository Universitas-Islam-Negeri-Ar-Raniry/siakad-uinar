import type { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../../generated/prisma/client";
import { querystring } from "../../../common/schema";
import { forgetByPattern, remember } from "../../../helpers/redis/cache";
import { buildCacheKey } from "../../../helpers/redis/cache-key";
import {
   cakupanDariQuery,
   pilahTargetGenerate,
   POLA_CACHE_GENERATE,
   prosesGenerateMassal,
   TTL_FORM_OPTIONS,
   type StatusGenerate,
} from "./aturan";
import {
   generateSatuRepository,
   getAllRepository,
   getFormOptionsRepository,
   getKurikulumProdiRepository,
   getRingkasanRepository,
   getTargetRepository,
} from "./repository";

type Cakupan = { id_periode_pendaftaran: string; id_program_studi: string };
type QueryCakupan = { id_periode_pendaftaran?: string; id_program_studi?: string };
type GenerateQuery = querystring & QueryCakupan & { status?: StatusGenerate | "" };
type GenerateBody = Cakupan & { id_tahun_kurikulum: string; id_pendaftar?: string[] };

export const getAllService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as GenerateQuery;

   const take = Number(query.limit) || 25;
   const filter = {
      ...cakupanDariQuery(query),
      search: query.search,
      status: query.status,
      take,
      skip: take * (Number(query.page) || 0),
   };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getAllRepository(prisma, filter),
   });

   return reply.send({ success: true, ...data });
};

export const getRingkasanService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as QueryCakupan;

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getRingkasanRepository(prisma, cakupanDariQuery(query)),
   });

   return reply.send({ success: true, data });
};

export const getFormOptionsService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const data = await remember({
      key: buildCacheKey(request),
      ttl: TTL_FORM_OPTIONS,
      callback: async () => await getFormOptionsRepository(prisma),
   });

   return reply.send({ success: true, data });
};

export const generateService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const body = request.body as GenerateBody;
   const cakupan = { id_periode_pendaftaran: body.id_periode_pendaftaran, id_program_studi: body.id_program_studi };

   const kurikulum = await getKurikulumProdiRepository(prisma, body.id_program_studi, body.id_tahun_kurikulum);
   if (!kurikulum) {
      return reply
         .status(400)
         .send({ success: false, message: "Program studi belum memiliki kurikulum untuk tahun kurikulum yang dipilih." });
   }

   const target = pilahTargetGenerate(body.id_pendaftar, await getTargetRepository(prisma, cakupan));
   const user = request.user?.preferred_username ?? "pmb";
   const hasil = await prosesGenerateMassal(target.proses, (id_pendaftar) =>
      generateSatuRepository(prisma, {
         ...cakupan,
         id_pendaftar,
         id_tahun_kurikulum: body.id_tahun_kurikulum,
         id_kurikulum_prodi: kurikulum.id,
         user,
      }),
   );

   const sudah = target.sudah + hasil.sudah;
   const gagal = [...target.gagal, ...hasil.gagal];

   for (const pola of POLA_CACHE_GENERATE) await forgetByPattern(pola);

   return reply.send({
      success: true,
      message: `${hasil.dibuat.length} mahasiswa dibuat, ${sudah} sudah ada sebelumnya, ${gagal.length} gagal.`,
      data: { dibuat: hasil.dibuat, sudah, gagal },
   });
};

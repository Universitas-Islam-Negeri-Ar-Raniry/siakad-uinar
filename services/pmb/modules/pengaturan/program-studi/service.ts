import { FastifyReply, FastifyRequest } from "fastify";
import { Prisma, PrismaClient } from "../../../../../generated/prisma/client";
import { querystring } from "../../../common/schema";
import { forgetByPattern, forgetByRequest, remember } from "../../../helpers/redis/cache";
import { buildCachePattern, buildCacheKey } from "../../../helpers/redis/cache-key";
import { perubahanProdiTerkunci, prefixBentrok } from "../../daftar-ulang/aturan";
import { prodiDirujukDaftarUlang } from "../../daftar-ulang/guard";
import { getPengaturanNimRepository } from "../periode-pendaftaran/repository";
import { deleteRepository, getAllRepository, getFormOptionsRepository, updateRepository } from "./repository";
import { POLA_CACHE_REKOMENDASI } from "../../kelulusan/aturan";

type ProgramStudiQuery = querystring & {
   id_periode_pendaftaran?: string;
};

type ProgramStudiBody = {
   kuota?: number | null;
   prefix_nim: number;
   jumlah_urut_nim: number;
};

const notFound = (reply: FastifyReply) =>
   reply.status(404).send({
      success: false,
      message: "Data program studi pendaftaran tidak ditemukan.",
   });

/**
 * Data yang sama juga tampil di bawah `/periode-pendaftaran` (list, detail, dan tab program studi),
 * jadi cache GET di sana ikut dihapus selain cache modul ini.
 */
const forgetCache = async (request: FastifyRequest) => {
   await forgetByRequest(request, true);
   // Kuota dan prodi yang dibuka menentukan saran di halaman rekomendasi prodi.
   await forgetByPattern(POLA_CACHE_REKOMENDASI);

   const periodePattern = buildCachePattern(request).replace(/\/program-studi.*$/, "/periode-pendaftaran");

   return await forgetByPattern(`${periodePattern}*`);
};

export const getAllService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as ProgramStudiQuery;

   const take = Number(query.limit) || 25;
   const filter = {
      take,
      skip: take * (Number(query.page) || 0),
      search: query.search?.trim() || undefined,
      id_periode_pendaftaran: query.id_periode_pendaftaran,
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

export const updateService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_program_studi_pendaftaran: string };
   const body = request.body as ProgramStudiBody;
   const prefix_nim = Number(body.prefix_nim);
   const jumlah_urut_nim = Number(body.jumlah_urut_nim);

   const lama = await prisma.program_studi_pendaftaran.findUnique({
      where: { id: params.id_program_studi_pendaftaran },
      select: { id_periode_pendaftaran: true, id_jenis_program_periode_pendaftaran: true, id_program_studi: true, prefix_nim: true, jumlah_urut_nim: true },
   });
   if (!lama) return notFound(reply);

   // Sama dengan ubah prodi di detail periode: prefix/jumlah urut NIM dikunci sejak ada konfirmasi daftar ulang.
   const lamaNum = { ...lama, prefix_nim: Number(lama.prefix_nim), jumlah_urut_nim: Number(lama.jumlah_urut_nim) };
   if (perubahanProdiTerkunci(lamaNum, { ...lamaNum, prefix_nim, jumlah_urut_nim }) && (await prodiDirujukDaftarUlang(prisma, params.id_program_studi_pendaftaran))) {
      return reply.status(409).send({
         success: false,
         message: "Prefix dan jumlah urut NIM tidak dapat diubah karena sudah ada pendaftar yang daftar ulang.",
         errors: { prefix_nim: "Sudah dipakai daftar ulang." },
      });
   }

   const bentrok = (await getPengaturanNimRepository(prisma, params.id_program_studi_pendaftaran)).find((x) => prefixBentrok({ prefix: prefix_nim, jumlah: jumlah_urut_nim }, x));
   if (bentrok) {
      return reply.status(400).send({
         success: false,
         message: "Validasi gagal",
         errors: { prefix_nim: `Prefix NIM tumpang tindih dengan prefix ${bentrok.prefix} (${bentrok.jumlah} digit urut); NIM bisa kembar.` },
      });
   }

   let updated: number;

   try {
      updated = await updateRepository(prisma, params.id_program_studi_pendaftaran, {
         kuota: body.kuota == null ? null : Number(body.kuota),
         prefix_nim,
         jumlah_urut_nim,
         user_modified: request.user?.preferred_username,
      });
   } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
         return reply.status(409).send({
            success: false,
            message: "Program studi dengan jenis program dan prefix NIM tersebut sudah terdaftar pada periode pendaftaran ini.",
         });
      }

      throw error;
   }

   if (updated === 0) return notFound(reply);

   await forgetCache(request);

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

export const deleteService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_program_studi_pendaftaran: string };

   if (await prodiDirujukDaftarUlang(prisma, params.id_program_studi_pendaftaran)) {
      return reply.status(409).send({ success: false, message: "Program studi sudah dipakai daftar ulang dan tidak dapat dihapus." });
   }

   const deleted = await deleteRepository(prisma, params.id_program_studi_pendaftaran);

   if (deleted === 0) return notFound(reply);

   await forgetCache(request);

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

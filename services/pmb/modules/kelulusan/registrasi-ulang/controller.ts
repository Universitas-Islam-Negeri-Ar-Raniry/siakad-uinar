import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { responseDataTable, responseSuccess } from "../../../common/schema";
import { bodyLunas, paramsPendaftar, paramsSyarat, queryFilter, queryRegistrasi, queryRingkasan } from "./schema";
import { batalkanService, eksporService, getAllService, getBerkasService, getDetailService, getFormOptionsService, getJawabanService, getRingkasanService, hapusBerkasService, simpanBerkasService, tandaiLunasService, unduhBerkasService } from "./service";

const tags = ["Kelulusan"];

export const kelulusanRegistrasiUlangController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;

   fastify.get(
      "",
      { schema: { tags, querystring: queryRegistrasi, response: { 200: responseDataTable } } },
      async (request: FastifyRequest, reply: FastifyReply) => await getAllService(prisma, request, reply),
   );

   fastify.get(
      "/ringkasan",
      { schema: { tags, querystring: queryRingkasan, response: { 200: responseSuccess } } },
      async (request: FastifyRequest, reply: FastifyReply) => await getRingkasanService(prisma, request, reply),
   );

   fastify.get(
      "/form-options",
      { schema: { tags, response: { 200: responseSuccess } } },
      async (request: FastifyRequest, reply: FastifyReply) => await getFormOptionsService(prisma, request, reply),
   );

   fastify.get(
      "/ekspor",
      { schema: { tags, querystring: queryFilter } },
      async (request: FastifyRequest, reply: FastifyReply) => await eksporService(prisma, request, reply),
   );

   fastify.put(
      "/lunas",
      { schema: { tags, body: bodyLunas, response: { 200: responseSuccess } } },
      async (request: FastifyRequest, reply: FastifyReply) => await tandaiLunasService(prisma, request, reply),
   );

   fastify.get(
      "/:id_pendaftar/jawaban",
      { schema: { tags, params: paramsPendaftar } },
      async (request: FastifyRequest, reply: FastifyReply) => await getJawabanService(prisma, request, reply),
   );

   fastify.get(
      "/:id_pendaftar/berkas",
      { schema: { tags, params: paramsPendaftar } },
      async (request: FastifyRequest, reply: FastifyReply) => await getBerkasService(prisma, request, reply),
   );

   // Multipart (field `file`) untuk syarat upload_berkas, JSON `{ link }` untuk syarat link.
   fastify.put(
      "/:id_pendaftar/berkas/:id_syarat_pendaftaran",
      { schema: { tags, params: paramsSyarat } },
      async (request: FastifyRequest, reply: FastifyReply) => await simpanBerkasService(prisma, request, reply),
   );

   fastify.delete(
      "/:id_pendaftar/berkas/:id_syarat_pendaftaran",
      { schema: { tags, params: paramsSyarat } },
      async (request: FastifyRequest, reply: FastifyReply) => await hapusBerkasService(prisma, request, reply),
   );

   fastify.get(
      "/:id_pendaftar/berkas/:id_syarat_pendaftaran/unduh",
      { schema: { tags, params: paramsSyarat } },
      async (request: FastifyRequest, reply: FastifyReply) => await unduhBerkasService(prisma, request, reply),
   );

   fastify.get(
      "/:id_pendaftar",
      { schema: { tags, params: paramsPendaftar } },
      async (request: FastifyRequest, reply: FastifyReply) => await getDetailService(prisma, request, reply),
   );

   fastify.delete(
      "/:id_pendaftar",
      { schema: { tags, params: paramsPendaftar } },
      async (request: FastifyRequest, reply: FastifyReply) => await batalkanService(prisma, request, reply),
   );
};

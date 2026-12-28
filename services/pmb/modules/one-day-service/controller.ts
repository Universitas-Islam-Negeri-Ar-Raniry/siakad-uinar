import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { responseDataTable, responseSubmitSuccess, responseSuccess } from "../../common/schema";
import { paramsIdPendaftar, payloadDihubungi, queryEksporPeminat, queryPeminat, queryPendaftarOds, queryPendaftarOdsVerifikasi, queryRingkasan } from "./schema";
import {
   eksporPeminatService,
   getDaftarUlangOdsService,
   getOpsiService,
   getPeminatService,
   getPendaftarOdsService,
   getPesertaSeleksiService,
   getRingkasanService,
   ubahDihubungiService,
} from "./service";

export const oneDayServiceController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;
   const tags = ["One Day Service"];
   const handle =
      (service: (p: typeof prisma, request: FastifyRequest, reply: FastifyReply) => Promise<unknown>) =>
      async (request: FastifyRequest, reply: FastifyReply) =>
         await service(prisma, request, reply);

   fastify.get("/opsi", { schema: { tags, response: { 200: responseSuccess } } }, handle(getOpsiService));

   fastify.get("/ringkasan", { schema: { tags, querystring: queryRingkasan, response: { 200: responseSuccess } } }, handle(getRingkasanService));

   fastify.get("/peminat/ekspor", { schema: { tags, querystring: queryEksporPeminat } }, handle(eksporPeminatService));

   fastify.get(
      "/peminat",
      { schema: { tags, querystring: queryPeminat, response: { 200: responseDataTable } } },
      handle(getPeminatService),
   );

   fastify.put(
      "/peminat/:id_pendaftar/dihubungi",
      { schema: { tags, params: paramsIdPendaftar, body: payloadDihubungi, response: { 200: responseSubmitSuccess } } },
      handle(ubahDihubungiService),
   );

   fastify.get(
      "/pendaftar",
      { schema: { tags, querystring: queryPendaftarOdsVerifikasi, response: { 200: responseDataTable } } },
      handle(getPendaftarOdsService),
   );

   fastify.get(
      "/peserta-seleksi",
      { schema: { tags, querystring: queryPendaftarOds, response: { 200: responseDataTable } } },
      handle(getPesertaSeleksiService),
   );

   fastify.get(
      "/daftar-ulang",
      { schema: { tags, querystring: queryPendaftarOds, response: { 200: responseDataTable } } },
      handle(getDaftarUlangOdsService),
   );
};

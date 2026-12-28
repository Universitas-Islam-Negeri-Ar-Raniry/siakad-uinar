import type { FastifyPluginAsync } from "fastify";
import { paginationQuerySchema, responseDataTable, responseSubmitSuccess, responseSuccess } from "../../common/schema";
import { paramsId, paramsKunci, payloadAplikasiInternal, payloadKunci, payloadStatus, responsKunciBaru } from "./schema";
import {
   cabutKunciService,
   createKunciService,
   createService,
   getAllService,
   getByIdService,
   getLogAksesService,
   lihatKunciService,
   updateService,
   updateStatusService,
} from "./service";

export const aplikasiInternalController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;
   const tags = ["Aplikasi Internal"];

   fastify.get(
      "",
      { schema: { tags, querystring: paginationQuerySchema, response: { 200: responseDataTable } } },
      async (request, reply) => await getAllService(prisma, request, reply),
   );

   fastify.post(
      "",
      { schema: { tags, body: payloadAplikasiInternal, response: { 200: responseSubmitSuccess } } },
      async (request, reply) => await createService(prisma, request, reply),
   );

   fastify.get(
      "/:id",
      { schema: { tags, params: paramsId, response: { 200: responseSuccess } } },
      async (request, reply) => await getByIdService(prisma, request, reply),
   );

   fastify.get(
      "/:id/log-akses",
      { schema: { tags, params: paramsId, querystring: paginationQuerySchema, response: { 200: responseDataTable } } },
      async (request, reply) => await getLogAksesService(prisma, request, reply),
   );

   fastify.put(
      "/:id",
      { schema: { tags, params: paramsId, body: payloadAplikasiInternal, response: { 200: responseSubmitSuccess } } },
      async (request, reply) => await updateService(prisma, request, reply),
   );

   fastify.post(
      "/:id/status",
      { schema: { tags, params: paramsId, body: payloadStatus, response: { 200: responseSubmitSuccess } } },
      async (request, reply) => await updateStatusService(prisma, request, reply),
   );

   fastify.post(
      "/:id/kunci",
      { schema: { tags, params: paramsId, body: payloadKunci, response: { 200: responsKunciBaru } } },
      async (request, reply) => await createKunciService(prisma, request, reply),
   );

   // POST, bukan GET, supaya key tidak pernah tersimpan di cache atau riwayat browser.
   fastify.post(
      "/:id/kunci/:id_kunci/lihat",
      { schema: { tags, params: paramsKunci, response: { 200: responseSuccess } } },
      async (request, reply) => await lihatKunciService(prisma, request, reply),
   );

   fastify.post(
      "/:id/kunci/:id_kunci/cabut",
      { schema: { tags, params: paramsKunci, response: { 200: responseSubmitSuccess } } },
      async (request, reply) => await cabutKunciService(prisma, request, reply),
   );
};

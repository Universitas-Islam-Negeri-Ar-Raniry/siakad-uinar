import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { responseDataTable, responseSubmitSuccess, responseSuccess } from "../../../common/schema";
import { id_jadwal_seleksi_pendaftaran, payloadJadwalSeleksiPendaftaran, queryJadwalSeleksiPendaftaran } from "./schema";
import { deleteService, getAllService, getFormOptionsService, updateService } from "./service";

export const pengaturanSeleksiPendaftaranController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;

   fastify.get(
      "",
      {
         schema: {
            tags: ["Pengaturan"],
            querystring: queryJadwalSeleksiPendaftaran,
            response: {
               200: responseDataTable,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getAllService(prisma, request, reply),
   );

   fastify.get(
      "/form-options",
      {
         schema: {
            tags: ["Pengaturan"],
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getFormOptionsService(prisma, request, reply),
   );

   fastify.put(
      "/:id_jadwal_seleksi_pendaftaran",
      {
         schema: {
            tags: ["Pengaturan"],
            params: id_jadwal_seleksi_pendaftaran,
            body: payloadJadwalSeleksiPendaftaran,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await updateService(prisma, request, reply),
   );

   fastify.delete(
      "/:id_jadwal_seleksi_pendaftaran",
      {
         schema: {
            tags: ["Pengaturan"],
            params: id_jadwal_seleksi_pendaftaran,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await deleteService(prisma, request, reply),
   );
};

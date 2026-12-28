import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { id_periode_pendaftaran_publik, responsePeriodePublikDetail, responsePeriodePublikList } from "./schema";
import { getAllService, getDetailService } from "./service";

/** Endpoint tanpa login untuk portal pmb-frontend; hanya periode berstatus AKTIF. */
export const publicPeriodeController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;

   fastify.get(
      "",
      {
         schema: {
            tags: ["Publik"],
            security: [],
            response: { 200: responsePeriodePublikList },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getAllService(prisma, request, reply),
   );

   fastify.get(
      "/:id",
      {
         schema: {
            tags: ["Publik"],
            security: [],
            params: id_periode_pendaftaran_publik,
            response: { 200: responsePeriodePublikDetail },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getDetailService(prisma, request, reply),
   );
};

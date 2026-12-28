import { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../../generated/prisma/client";
import { DateHelper } from "../../../helpers/date";
import { remember } from "../../../helpers/redis/cache";
import { buildCacheKey } from "../../../helpers/redis/cache-key";
import { getAllRepository, getOptionsRepository, getPeriodeAktifRepository } from "./repository";

export const getAllService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as { id_periode?: number };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => {
         const idPeriode = query.id_periode ?? Number((await getPeriodeAktifRepository(prisma))?.id_periode ?? 0);

         if (!idPeriode) {
            return [];
         }

         const results = await getAllRepository(prisma, idPeriode);

         return results.map((item) => ({
            ...item,
            tanggal_mulai: DateHelper.toISODate(item.tanggal_mulai),
            tanggal_selesai: DateHelper.toISODate(item.tanggal_selesai),
         }));
      },
   });

   return reply.send({
      success: true,
      data,
   });
};

export const getOptionsService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getOptionsRepository(prisma),
   });

   return reply.send({
      success: true,
      data,
   });
};

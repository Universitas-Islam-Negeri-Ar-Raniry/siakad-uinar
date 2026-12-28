import { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../../generated/prisma/client";
import { remember } from "../../../helpers/redis/cache";
import { buildCacheKey } from "../../../helpers/redis/cache-key";
import { getKartuHasilStudiRepository, getRiwayatPendidikanRepository } from "./repository";

export const getKartuHasilStudiService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const nim = request.user?.preferred_username;

   if (!nim) {
      return reply.status(401).send({
         success: false,
         message: "Sesi login tidak valid",
      });
   }

   const data = await remember({
      // Data bersifat per mahasiswa, NIM wajib masuk ke cache key.
      key: `${buildCacheKey(request)}:${nim}`,
      callback: async () => {
         const riwayatPendidikan = await getRiwayatPendidikanRepository(prisma, nim);

         if (!riwayatPendidikan) {
            return null;
         }

         return await getKartuHasilStudiRepository(prisma, riwayatPendidikan.id);
      },
   });

   if (!data) {
      return reply.status(404).send({
         success: false,
         message: "Data tidak ditemukan",
      });
   }

   return reply.send({
      success: true,
      data,
   });
};

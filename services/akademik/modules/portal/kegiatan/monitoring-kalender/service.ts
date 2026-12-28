import { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../../../generated/prisma/client";
import { remember } from "../../../../helpers/redis/cache";
import { buildCacheKey } from "../../../../helpers/redis/cache-key";
import { getAllRepository } from "./repository";
import dayjs from "dayjs";

export const getAllService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => {
         const results = await getAllRepository(prisma);

         const today = dayjs().startOf("day");

         return results.map((item) => {
            const tanggalMulai = dayjs(item.tanggal_mulai).startOf("day");
            const tanggalSelesai = dayjs(item.tanggal_selesai).startOf("day");

            let status: "SELESAI" | "BERLANGSUNG" | "AKAN_DATANG";

            if (today.isBefore(tanggalMulai)) {
               status = "AKAN_DATANG";
            } else if (today.isAfter(tanggalSelesai)) {
               status = "SELESAI";
            } else {
               status = "BERLANGSUNG";
            }

            return {
               ...item,
               status,
            };
         });
      },
   });

   return reply.send({
      success: true,
      data,
   });
};

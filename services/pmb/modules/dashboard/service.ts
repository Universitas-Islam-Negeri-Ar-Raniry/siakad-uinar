import { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../generated/prisma/client";
import { remember } from "../../helpers/redis/cache";
import { buildCacheKey } from "../../helpers/redis/cache-key";
import { hariIniJakarta } from "./aturan";
import { getFilterOptions, getLingkup, type Lingkup, type QueryLingkup } from "./lingkup";

export type NamaTab =
   | "statistik"
   | "statistik-tren"
   | "info-grafik"
   | "info-grafik-asal"
   | "funnel-bulanan"
   | "mahasiswa"
   | "wilayah"
   | "sekolah"
   | "perguruan-tinggi"
   | "seleksi"
   | "kuesioner"
   | "orang-tua";

export type TabFn = (prisma: PrismaClient, lingkup: Lingkup, query: Record<string, unknown>, hariIni: string) => Promise<unknown>;

/** Handler satu tab: `data` null bila tak ada periode akademik; selain itu di-cache 60 detik per kombinasi query. */
export const getTabService = (prisma: PrismaClient, fn: TabFn) => async (request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as Record<string, unknown>;

   const data = await remember({
      key: buildCacheKey(request),
      ttl: 60,
      callback: async () => {
         const hariIni = hariIniJakarta();
         const lingkup = await getLingkup(prisma, query as QueryLingkup, hariIni);
         return lingkup ? await fn(prisma, lingkup, query, hariIni) : null;
      },
   });

   return reply.send({ success: true, data });
};

export const getFilterOptionsService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const data = await remember({ key: buildCacheKey(request), ttl: 60, callback: async () => await getFilterOptions(prisma, hariIniJakarta()) });
   return reply.send({ success: true, data });
};

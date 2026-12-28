import { PrismaPg } from "@prisma/adapter-pg";
import "dotenv/config";
import type { FastifyPluginAsync } from "fastify";
import fp from "fastify-plugin";
import { PrismaClient } from "../generated/prisma/client";

const connectionString = `${process.env.DATABASE_URL}`;

/**
 * Pool koneksi node-postgres, dipakai bersama oleh semua service (akademik, administrasi, mbkm, mahasiswa).
 * - DB_POOL_MAX: jumlah koneksi maksimum per proses (default 10, sama dengan default node-postgres).
 *   Pastikan total (jumlah service × replika × DB_POOL_MAX) masih di bawah max_connections PostgreSQL.
 * - DB_POOL_CONNECTION_TIMEOUT_MS: batas waktu menunggu koneksi kosong (default 15 detik). Tanpa batas ini,
 *   saat pool penuh request akan antre tanpa batas dan terlihat "macet"; dengan batas, request gagal cepat.
 */
const adapter = new PrismaPg({
   connectionString,
   max: Number(process.env.DB_POOL_MAX ?? 10),
   connectionTimeoutMillis: Number(process.env.DB_POOL_CONNECTION_TIMEOUT_MS ?? 15000),
});

/**
 * Decimal transformer
 */
function normalizeDecimal(value: unknown): unknown {
   if (Array.isArray(value)) {
      return value.map(normalizeDecimal);
   }

   if (value instanceof Date) {
      return isNaN(value.getTime()) ? null : value.toISOString();
   }

   if (value && typeof value === "object") {
      if ("toNumber" in value && typeof (value as any).toNumber === "function") {
         return (value as any).toNumber();
      }

      return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, normalizeDecimal(v)]));
   }

   return value;
}

/**
 * Prisma client dengan query extension
 */
export const prisma = new PrismaClient({
   adapter,
   log: ["warn", "error"],
}).$extends({
   query: {
      $allModels: {
         async $allOperations({ args, query }) {
            const result = await query(args);

            return normalizeDecimal(result);
         },
      },
   },
});

const prismaPlugin: FastifyPluginAsync = async (fastify) => {
   await prisma.$connect();

   fastify.decorate("prisma", prisma as PrismaClient);

   fastify.addHook("onClose", async () => {
      await prisma.$disconnect();
   });
};

export default fp(prismaPlugin, {
   name: "prisma",
});
